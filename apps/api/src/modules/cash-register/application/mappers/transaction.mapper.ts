import type {
  Barber,
  Client,
  Payment,
  Transaction,
  TransactionItem,
} from '@dap-barber/database';
import type {
  PaymentMethod,
  PaymentResponse,
  TransactionItemResponse,
  TransactionResponse,
  TransactionStatus,
} from '@dap-barber/shared-types';

type WithRelations = Transaction & {
  barber: Barber | null;
  client: Client | null;
  items: TransactionItem[];
  payments: Payment[];
};

export class TransactionMapper {
  static toResponse(t: WithRelations): TransactionResponse {
    return {
      id: t.id,
      code: t.code,
      status: t.status as TransactionStatus,
      subtotal: Number(t.subtotal),
      discount: Number(t.discount),
      tip: Number(t.tip),
      total: Number(t.total),
      commissionAmount: Number(t.commissionAmount),
      paidAt: t.paidAt?.toISOString() ?? null,
      notes: t.notes,
      clientId: t.clientId,
      clientName: t.client?.name ?? null,
      barberId: t.barberId,
      barberName: t.barber?.displayName ?? null,
      appointmentId: t.appointmentId,
      items: t.items.map<TransactionItemResponse>((i) => ({
        id: i.id,
        serviceId: i.serviceId,
        description: i.description,
        unitPrice: Number(i.unitPrice),
        quantity: i.quantity,
        total: Number(i.total),
      })),
      payments: t.payments.map<PaymentResponse>((p) => ({
        id: p.id,
        method: p.method as PaymentMethod,
        amount: Number(p.amount),
        pixQrCode: p.pixQrCode,
        cardLast4: p.cardLast4,
        receivedAt: p.receivedAt.toISOString(),
      })),
      createdAt: t.createdAt.toISOString(),
    };
  }
}
