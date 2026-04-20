'use client';

import { Card, CardContent, CardHeader, CardTitle, Input, Label, Skeleton } from '@dap-barber/ui';
import { useState } from 'react';

import { formatCurrency, toYMD } from '@/lib/format';
import { useRevenueReport } from '@/hooks/use-reports';

export default function RelatoriosPage() {
  const today = new Date();
  const thirtyAgo = new Date(today);
  thirtyAgo.setDate(today.getDate() - 30);

  const [startDate, setStartDate] = useState(toYMD(thirtyAgo));
  const [endDate, setEndDate] = useState(toYMD(today));
  const { data, isLoading } = useRevenueReport(startDate, endDate);

  return (
    <div className="space-y-[var(--spacing-md)]">
      <header>
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-admin-text-muted)]">
          ANALYTICS
        </div>
        <h1 className="mt-1 text-2xl font-mono font-semibold">Relatorios</h1>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Periodo</CardTitle>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Label htmlFor="start">De</Label>
              <Input id="start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="end">Ate</Label>
              <Input id="end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
        </CardHeader>
      </Card>

      {isLoading || !data ? (
        <Skeleton className="h-96" />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-[var(--spacing-sm)]">
            <StatBox label="Receita total" value={formatCurrency(data.totalRevenue)} />
            <StatBox label="Atendimentos" value={data.totalAppointments} />
            <StatBox label="Ticket medio" value={formatCurrency(data.averageTicket)} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-[var(--spacing-md)]">
            <Card>
              <CardHeader><CardTitle>Ranking de barbeiros</CardTitle></CardHeader>
              <CardContent>
                {data.byBarber.length === 0 ? (
                  <p className="text-sm text-[var(--color-admin-text-muted)]">Sem dados no periodo.</p>
                ) : (
                  <ul className="space-y-3">
                    {data.byBarber.sort((a, b) => b.revenue - a.revenue).map((b, i) => (
                      <li key={b.barberId} className="flex items-center gap-3">
                        <div className="w-6 font-mono text-[11px] text-[var(--color-admin-text-muted)] text-center">{i + 1}</div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate">{b.barberName}</div>
                          <div className="text-xs text-[var(--color-admin-text-muted)]">{b.appointments} atendimentos &middot; comissao {formatCurrency(b.commission)}</div>
                        </div>
                        <div className="font-mono text-sm font-semibold">{formatCurrency(b.revenue)}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Ranking de servicos</CardTitle></CardHeader>
              <CardContent>
                {data.byService.length === 0 ? (
                  <p className="text-sm text-[var(--color-admin-text-muted)]">Sem dados no periodo.</p>
                ) : (
                  <ul className="space-y-3">
                    {data.byService.sort((a, b) => b.count - a.count).map((s, i) => (
                      <li key={s.serviceId} className="flex items-center gap-3">
                        <div className="w-6 font-mono text-[11px] text-[var(--color-admin-text-muted)] text-center">{i + 1}</div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate">{s.serviceName}</div>
                          <div className="text-xs text-[var(--color-admin-text-muted)]">{s.count} vendas</div>
                        </div>
                        <div className="font-mono text-sm font-semibold">{formatCurrency(s.revenue)}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle>Metodos de pagamento</CardTitle></CardHeader>
            <CardContent>
              {data.byPaymentMethod.length === 0 ? (
                <p className="text-sm text-[var(--color-admin-text-muted)]">Sem pagamentos no periodo.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {data.byPaymentMethod.map((m) => (
                    <div key={m.method} className="p-4 rounded-[var(--radius-md)] border border-[var(--color-admin-border)]">
                      <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">{m.method}</div>
                      <div className="mt-2 font-mono text-lg font-semibold">{formatCurrency(m.revenue)}</div>
                      <div className="text-xs text-[var(--color-admin-text-muted)]">{m.count} pagamentos</div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] p-[var(--spacing-sm)]">
      <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">{label}</div>
      <div className="mt-2 font-mono text-2xl font-semibold tabular-nums">{value}</div>
    </div>
  );
}
