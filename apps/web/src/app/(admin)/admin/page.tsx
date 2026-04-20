'use client';

import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Skeleton,
  StatCard,
} from '@dap-barber/ui';
import { CalendarDays, DollarSign, TrendingUp, Users } from 'lucide-react';

import { formatCurrency } from '@/lib/format';
import { useDashboardStats } from '@/hooks/use-reports';

export default function AdminDashboardPage() {
  const { data, isLoading } = useDashboardStats();

  return (
    <div className="space-y-[var(--spacing-md)]">
      <header>
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-admin-text-muted)]">
          VISAO GERAL
        </div>
        <h1 className="mt-1 text-2xl font-mono font-semibold">Dashboard</h1>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[var(--spacing-sm)]">
        {isLoading || !data ? (
          <>
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </>
        ) : (
          <>
            <StatCard
              label="Receita hoje"
              value={formatCurrency(data.todayRevenue)}
              accent="success"
              icon={DollarSign}
            />
            <StatCard
              label="Atendimentos hoje"
              value={data.todayAppointments}
              accent="info"
              icon={CalendarDays}
            />
            <StatCard
              label="Receita da semana"
              value={formatCurrency(data.weekRevenue)}
              accent="accent"
              icon={TrendingUp}
            />
            <StatCard
              label="Clientes ativos"
              value={data.totalClients}
              icon={Users}
            />
          </>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-[var(--spacing-md)]">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Receita (ultimos 7 dias)</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading || !data ? (
              <Skeleton className="h-56" />
            ) : (
              <RevenueBarChart series={data.revenueByDay} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Proximos</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading || !data ? (
              <Skeleton className="h-56" />
            ) : data.nextAppointments.length === 0 ? (
              <p className="text-sm text-[var(--color-admin-text-muted)]">
                Nenhum agendamento futuro.
              </p>
            ) : (
              <ul className="space-y-3">
                {data.nextAppointments.map((a) => (
                  <li
                    key={a.id}
                    className="flex items-start gap-3 border-b border-[var(--color-admin-border)] pb-3 last:border-0 last:pb-0"
                  >
                    <div className="text-center font-mono">
                      <div className="text-[10px] uppercase text-[var(--color-admin-text-muted)]">
                        {new Date(a.startAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                      </div>
                      <div className="text-sm font-semibold">
                        {new Date(a.startAt).toLocaleTimeString('pt-BR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium truncate">{a.clientName}</div>
                      <div className="text-xs text-[var(--color-admin-text-muted)] truncate">
                        {a.serviceNames.join(', ')}
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[11px]">
                        <Badge variant="neutral">{a.barberName}</Badge>
                        <span className="font-mono">{formatCurrency(a.totalPrice)}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function RevenueBarChart({ series }: { series: { date: string; revenue: number; appointments: number }[] }) {
  const max = Math.max(1, ...series.map((s) => s.revenue));
  return (
    <div className="flex items-end gap-2 h-48">
      {series.map((s) => {
        const height = (s.revenue / max) * 100;
        return (
          <div key={s.date} className="flex-1 flex flex-col items-center gap-2">
            <div
              className="w-full bg-[var(--color-admin-accent)] rounded-t-[var(--radius-sm)] min-h-[4px] transition-all"
              style={{ height: `${height}%` }}
              title={`${s.date}: ${formatCurrency(s.revenue)}`}
            />
            <div className="font-mono text-[10px] uppercase text-[var(--color-admin-text-muted)]">
              {new Date(s.date).toLocaleDateString('pt-BR', { weekday: 'short' })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

RevenueBarChart.displayName = 'RevenueBarChart';
