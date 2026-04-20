import type { Barbershop, BusinessHour } from '@dap-barber/database';
import type { BarbershopResponse, BusinessHourResponse, WeekDay } from '@dap-barber/shared-types';

type ShopWithHours = Barbershop & { businessHours?: BusinessHour[] };

export class BarbershopMapper {
  static toResponse(shop: ShopWithHours): BarbershopResponse {
    return {
      id: shop.id,
      name: shop.name,
      slug: shop.slug,
      description: shop.description,
      logoUrl: shop.logoUrl,
      coverUrl: shop.coverUrl,
      email: shop.email,
      phone: shop.phone,
      cnpj: shop.cnpj,
      addressLine: shop.addressLine,
      city: shop.city,
      state: shop.state,
      zipCode: shop.zipCode,
      timezone: shop.timezone,
      currency: shop.currency,
      active: shop.active,
      businessHours: (shop.businessHours ?? []).map<BusinessHourResponse>((h) => ({
        weekday: h.weekday as WeekDay,
        openTime: h.openTime,
        closeTime: h.closeTime,
        isClosed: h.isClosed,
      })),
      createdAt: shop.createdAt.toISOString(),
    };
  }
}
