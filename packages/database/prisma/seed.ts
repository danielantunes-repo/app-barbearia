/* eslint-disable no-console */
import { PrismaClient, UserRole, ThemePreference, WeekDay, ServiceCategory } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const barbershop = await prisma.barbershop.upsert({
    where: { slug: 'dap-barber-demo' },
    update: {},
    create: {
      name: 'Dap Barber - Demo',
      slug: 'dap-barber-demo',
      description: 'Barbearia de demonstracao',
      email: 'contato@dapbarber.demo',
      phone: '11999990000',
      city: 'Sao Paulo',
      state: 'SP',
      timezone: 'America/Sao_Paulo',
      currency: 'BRL',
    },
  });

  const weekdays: WeekDay[] = [
    WeekDay.MONDAY,
    WeekDay.TUESDAY,
    WeekDay.WEDNESDAY,
    WeekDay.THURSDAY,
    WeekDay.FRIDAY,
    WeekDay.SATURDAY,
  ];
  for (const weekday of weekdays) {
    await prisma.businessHour.upsert({
      where: { barbershopId_weekday: { barbershopId: barbershop.id, weekday } },
      update: {},
      create: {
        barbershopId: barbershop.id,
        weekday,
        openTime: weekday === WeekDay.SATURDAY ? '09:00' : '09:00',
        closeTime: weekday === WeekDay.SATURDAY ? '18:00' : '20:00',
      },
    });
  }

  const passwordHash = await bcrypt.hash('admin123', 12);

  const owner = await prisma.user.upsert({
    where: { email: 'owner@dapbarber.demo' },
    update: {},
    create: {
      email: 'owner@dapbarber.demo',
      passwordHash,
      name: 'Dap Owner',
      role: UserRole.OWNER,
      theme: ThemePreference.DAY,
      barbershopId: barbershop.id,
      emailVerifiedAt: new Date(),
    },
  });

  const barberUser = await prisma.user.upsert({
    where: { email: 'barber@dapbarber.demo' },
    update: {},
    create: {
      email: 'barber@dapbarber.demo',
      passwordHash,
      name: 'Joao Barbeiro',
      role: UserRole.BARBER,
      theme: ThemePreference.DAY,
      barbershopId: barbershop.id,
      emailVerifiedAt: new Date(),
    },
  });

  const barber = await prisma.barber.upsert({
    where: { userId: barberUser.id },
    update: {},
    create: {
      userId: barberUser.id,
      barbershopId: barbershop.id,
      displayName: 'Joao',
      bio: 'Especialista em cortes masculinos classicos',
      specialties: ['Corte', 'Barba'],
      commissionRate: 0.5,
      rating: 4.8,
      totalRatings: 42,
    },
  });

  for (const weekday of weekdays) {
    await prisma.barberSchedule.upsert({
      where: { barberId_weekday: { barberId: barber.id, weekday } },
      update: {},
      create: {
        barberId: barber.id,
        weekday,
        startTime: '09:00',
        endTime: weekday === WeekDay.SATURDAY ? '18:00' : '20:00',
      },
    });
  }

  const haircut = await prisma.service.create({
    data: {
      barbershopId: barbershop.id,
      name: 'Corte Masculino',
      description: 'Corte tradicional com tesoura e maquina',
      type: ServiceCategory.HAIRCUT,
      price: 50,
      durationMin: 30,
      order: 1,
    },
  });

  const beard = await prisma.service.create({
    data: {
      barbershopId: barbershop.id,
      name: 'Barba Completa',
      description: 'Aparacao e modelagem com navalha',
      type: ServiceCategory.BEARD,
      price: 35,
      durationMin: 20,
      order: 2,
    },
  });

  const combo = await prisma.service.create({
    data: {
      barbershopId: barbershop.id,
      name: 'Combo Corte + Barba',
      description: 'Corte e barba completa',
      type: ServiceCategory.COMBO,
      price: 75,
      durationMin: 45,
      order: 3,
    },
  });

  await prisma.barberService.createMany({
    data: [
      { barberId: barber.id, serviceId: haircut.id },
      { barberId: barber.id, serviceId: beard.id },
      { barberId: barber.id, serviceId: combo.id },
    ],
    skipDuplicates: true,
  });

  const clientUser = await prisma.user.upsert({
    where: { email: 'cliente@dapbarber.demo' },
    update: {},
    create: {
      email: 'cliente@dapbarber.demo',
      passwordHash,
      name: 'Carlos Cliente',
      role: UserRole.CLIENT,
      theme: ThemePreference.DAY,
      barbershopId: barbershop.id,
      emailVerifiedAt: new Date(),
    },
  });

  await prisma.client.upsert({
    where: { barbershopId_phone: { barbershopId: barbershop.id, phone: '11988887777' } },
    update: {},
    create: {
      userId: clientUser.id,
      barbershopId: barbershop.id,
      name: 'Carlos Cliente',
      email: 'cliente@dapbarber.demo',
      phone: '11988887777',
      loyaltyPoints: 120,
      totalVisits: 3,
      totalSpent: 210,
    },
  });

  await prisma.loyaltyRule.create({
    data: {
      barbershopId: barbershop.id,
      pointsPerReal: 1,
      freeServiceAfter: 10,
    },
  });

  console.log('Seed complete.');
  console.log('  Barbershop:', barbershop.slug);
  console.log('  Owner:      owner@dapbarber.demo / admin123');
  console.log('  Barber:     barber@dapbarber.demo / admin123');
  console.log('  Client:     cliente@dapbarber.demo / admin123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
