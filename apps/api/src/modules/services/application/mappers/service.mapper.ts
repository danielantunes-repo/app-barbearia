import type { Service, ServiceCategoryItem } from '@dap-barber/database';
import type { ServiceCategory, ServiceResponse } from '@dap-barber/shared-types';

type ServiceWithCategory = Service & { category?: ServiceCategoryItem | null };

export class ServiceMapper {
  static toResponse(service: ServiceWithCategory): ServiceResponse {
    return {
      id: service.id,
      name: service.name,
      description: service.description,
      type: service.type as ServiceCategory,
      price: Number(service.price),
      durationMin: service.durationMin,
      imageUrl: service.imageUrl,
      active: service.active,
      order: service.order,
      categoryId: service.categoryId,
      categoryName: service.category?.name ?? null,
      createdAt: service.createdAt.toISOString(),
    };
  }
}
