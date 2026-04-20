export interface DashboardStats {
  todayRevenue: number;
  todayAppointments: number;
  weekRevenue: number;
  monthRevenue: number;
  totalClients: number;
  occupancyRate: number;
  nextAppointments: NextAppointmentItem[];
  revenueByDay: DailyRevenuePoint[];
}

export interface NextAppointmentItem {
  id: string;
  clientName: string;
  barberName: string;
  serviceNames: string[];
  startAt: string;
  totalPrice: number;
}

export interface DailyRevenuePoint {
  date: string;
  revenue: number;
  appointments: number;
}

export interface RevenueReportQuery {
  startDate: string;
  endDate: string;
  barberId?: string;
  groupBy?: 'day' | 'week' | 'month';
}

export interface RevenueReport {
  totalRevenue: number;
  totalAppointments: number;
  averageTicket: number;
  series: DailyRevenuePoint[];
  byBarber: BarberRevenueItem[];
  byService: ServiceRevenueItem[];
  byPaymentMethod: PaymentMethodRevenueItem[];
}

export interface BarberRevenueItem {
  barberId: string;
  barberName: string;
  revenue: number;
  appointments: number;
  commission: number;
}

export interface ServiceRevenueItem {
  serviceId: string;
  serviceName: string;
  revenue: number;
  count: number;
}

export interface PaymentMethodRevenueItem {
  method: string;
  revenue: number;
  count: number;
}
