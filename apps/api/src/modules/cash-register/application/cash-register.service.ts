import { Injectable } from '@nestjs/common';
import {
  BusinessRuleError,
  ForbiddenError,
  NotFoundError,
  generateUuid,
} from '@dap-barber/domain';
import type { TransactionResponse } from '@dap-barber/shared-types';

import { PrismaService } from '../../../shared/prisma/prisma.service';

import type {
  AddItemDto,
  OpenTransactionDto,
  RegisterPaymentDto,
  UpdateTransactionDto,
} from './dtos/transaction.dtos';
import { TransactionMapper } from './mappers/transaction.mapper';

const RELATIONS = {
  barber: true,
  client: true,
  items: { orderBy: { id: 'asc' as const } },
  payments: { orderBy: { receivedAt: 'asc' as const } },
};

@Injectable()
export class CashRegisterService {
  constructor(private readonly prisma: PrismaService) {}

  private ensureShop(id: string | null): string {
    if (!id) throw new ForbiddenError('No barbershop in context');
    return id;
  }

  private async generateCode(barbershopId: string): Promise<string> {
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const count = await this.prisma.transaction.count({
      where: {
        barbershopId,
        createdAt: { gte: new Date(new Date().toDateString()) },
      },
    });
    return `CMD-${today}-${String(count + 1).padStart(3, '0')}`;
  }

  private async recalculate(id: string): Promise<void> {
    const t = await this.prisma.transaction.findFirstOrThrow({
      where: { id },
      include: { items: true },
    });
    const subtotal = t.items.reduce((s, i) => s + Number(i.total), 0);
    const total = Math.max(0, subtotal - Number(t.discount) + Number(t.tip));
    await this.prisma.transaction.update({
      where: { id },
      data: { subtotal, total },
    });
  }

  async listOpen(barbershopId: string | null): Promise<TransactionResponse[]> {
    const shopId = this.ensureShop(barbershopId);
    const items = await this.prisma.transaction.findMany({
      where: { barbershopId: shopId, status: 'OPEN', deletedAt: null },
      include: RELATIONS,
      orderBy: { createdAt: 'desc' },
    });
    return items.map(TransactionMapper.toResponse);
  }

  async byId(barbershopId: string | null, id: string): Promise<TransactionResponse> {
    const shopId = this.ensureShop(barbershopId);
    const t = await this.prisma.transaction.findFirst({
      where: { id, barbershopId: shopId, deletedAt: null },
      include: RELATIONS,
    });
    if (!t) throw new NotFoundError('Transaction', id);
    return TransactionMapper.toResponse(t);
  }

  async open(barbershopId: string | null, dto: OpenTransactionDto): Promise<TransactionResponse> {
    const shopId = this.ensureShop(barbershopId);
    const code = await this.generateCode(shopId);

    let itemsData: { serviceId?: string | null; description: string; unitPrice: number; quantity: number; total: number }[] = [];

    if (dto.appointmentId) {
      const appointment = await this.prisma.appointment.findFirst({
        where: { id: dto.appointmentId, barbershopId: shopId, deletedAt: null },
        include: { services: { include: { service: true } } },
      });
      if (!appointment) throw new NotFoundError('Appointment', dto.appointmentId);
      itemsData = appointment.services.map((s) => ({
        serviceId: s.serviceId,
        description: s.service.name,
        unitPrice: Number(s.price),
        quantity: 1,
        total: Number(s.price),
      }));
    }

    if (dto.items?.length) {
      itemsData.push(
        ...dto.items.map((i) => ({
          serviceId: i.serviceId ?? null,
          description: i.description,
          unitPrice: i.unitPrice,
          quantity: i.quantity ?? 1,
          total: (i.quantity ?? 1) * i.unitPrice,
        })),
      );
    }

    const subtotal = itemsData.reduce((s, i) => s + i.total, 0);

    const created = await this.prisma.transaction.create({
      data: {
        id: generateUuid(),
        barbershopId: shopId,
        code,
        status: 'OPEN',
        subtotal,
        discount: 0,
        tip: 0,
        total: subtotal,
        clientId: dto.clientId,
        barberId: dto.barberId,
        appointmentId: dto.appointmentId,
        items: {
          create: itemsData.map((i) => ({
            serviceId: i.serviceId ?? undefined,
            description: i.description,
            unitPrice: i.unitPrice,
            quantity: i.quantity,
            total: i.total,
          })),
        },
      },
      include: RELATIONS,
    });
    return TransactionMapper.toResponse(created);
  }

  async addItem(
    barbershopId: string | null,
    id: string,
    dto: AddItemDto,
  ): Promise<TransactionResponse> {
    const shopId = this.ensureShop(barbershopId);
    const t = await this.byId(shopId, id);
    if (t.status !== 'OPEN') throw new BusinessRuleError('Comanda nao esta aberta');
    const quantity = dto.quantity ?? 1;
    await this.prisma.transactionItem.create({
      data: {
        transactionId: id,
        serviceId: dto.serviceId,
        description: dto.description,
        unitPrice: dto.unitPrice,
        quantity,
        total: quantity * dto.unitPrice,
      },
    });
    await this.recalculate(id);
    return this.byId(shopId, id);
  }

  async removeItem(
    barbershopId: string | null,
    id: string,
    itemId: string,
  ): Promise<TransactionResponse> {
    const shopId = this.ensureShop(barbershopId);
    const t = await this.byId(shopId, id);
    if (t.status !== 'OPEN') throw new BusinessRuleError('Comanda nao esta aberta');
    await this.prisma.transactionItem.delete({ where: { id: itemId } });
    await this.recalculate(id);
    return this.byId(shopId, id);
  }

  async update(
    barbershopId: string | null,
    id: string,
    dto: UpdateTransactionDto,
  ): Promise<TransactionResponse> {
    const shopId = this.ensureShop(barbershopId);
    const t = await this.byId(shopId, id);
    if (t.status !== 'OPEN') throw new BusinessRuleError('Comanda nao esta aberta');
    await this.prisma.transaction.update({ where: { id }, data: dto });
    await this.recalculate(id);
    return this.byId(shopId, id);
  }

  async registerPayment(
    barbershopId: string | null,
    id: string,
    dto: RegisterPaymentDto,
  ): Promise<TransactionResponse> {
    const shopId = this.ensureShop(barbershopId);
    const t = await this.byId(shopId, id);
    if (t.status !== 'OPEN') throw new BusinessRuleError('Comanda nao esta aberta');

    await this.prisma.$transaction(async (tx) => {
      await tx.payment.create({
        data: {
          transactionId: id,
          method: dto.method,
          amount: dto.amount,
          pixTxid: dto.pixTxid,
          cardLast4: dto.cardLast4,
          pixQrCode: dto.method === 'PIX' ? `pix-qr-${id}` : undefined,
        },
      });

      const updated = await tx.transaction.findFirstOrThrow({
        where: { id },
        include: { payments: true, items: true, barber: true, appointment: true },
      });
      const paidTotal = updated.payments.reduce((s, p) => s + Number(p.amount), 0);

      if (paidTotal >= Number(updated.total)) {
        const commissionBase = Number(updated.subtotal);
        const commissionAmount = updated.barber
          ? commissionBase * Number(updated.barber.commissionRate)
          : 0;
        await tx.transaction.update({
          where: { id },
          data: {
            status: 'PAID',
            paidAt: new Date(),
            commissionAmount,
          },
        });
        if (updated.clientId) {
          await tx.client.update({
            where: { id: updated.clientId },
            data: {
              totalVisits: { increment: 1 },
              totalSpent: { increment: Number(updated.total) },
              lastVisitAt: new Date(),
              loyaltyPoints: { increment: Math.floor(Number(updated.total)) },
            },
          });
        }
        if (updated.appointmentId) {
          await tx.appointment.update({
            where: { id: updated.appointmentId },
            data: { status: 'COMPLETED', completedAt: new Date() },
          });
        }
      }
    });

    return this.byId(shopId, id);
  }

  async cancel(barbershopId: string | null, id: string): Promise<TransactionResponse> {
    const shopId = this.ensureShop(barbershopId);
    const t = await this.byId(shopId, id);
    if (t.status === 'PAID') throw new BusinessRuleError('Comanda ja paga nao pode ser cancelada');
    await this.prisma.transaction.update({
      where: { id },
      data: { status: 'CANCELLED', cancelledAt: new Date() },
    });
    return this.byId(shopId, id);
  }
}
