import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { NotFoundError } from '@dap-barber/domain';
import type { UserResponse } from '@dap-barber/shared-types';

import { PrismaService } from '../../../../shared/prisma/prisma.service';
import { UserMapper } from '../mappers/user.mapper';

import { GetMeQuery } from './get-me.query';

@QueryHandler(GetMeQuery)
export class GetMeHandler implements IQueryHandler<GetMeQuery, UserResponse> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: GetMeQuery): Promise<UserResponse> {
    const user = await this.prisma.user.findFirst({
      where: { id: query.userId, deletedAt: null },
      include: { barbershop: { select: { slug: true } } },
    });
    if (!user) throw new NotFoundError('User', query.userId);
    return UserMapper.toResponse(user);
  }
}
