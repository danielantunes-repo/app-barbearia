'use client';

import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Select, Skeleton } from '@dap-barber/ui';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { AppointmentStatus } from '@dap-barber/shared-types';

import { formatCurrency, toYMD } from '@/lib/format';
import { useAppointmentAction, useAppointmentsByDay, useCancelAppointment } from '@/hooks/use-appointments';
import { useBarbers } from '@/hooks/use-barbers';

const STATUS_VARIANT: Record<AppointmentStatus, 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'accent'> = {
  SCHEDULED: 'info',
  CONFIRMED: 'accent',
  IN_PROGRESS: 'warning',
  COMPLETED: 'success',
  CANCELLED: 'danger',
  NO_SHOW: 'danger',
};

function nextDay(d: Date, delta: number) {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + delta);
  return copy;
}

export default function AgendaPage() {
  const [date, setDate] = useState(() => new Date());
  const [barberId, setBarberId] = useState<string>('');

  const dateStr = toYMD(date);
  const { data: barbers } = useBarbers();
  const { data: appointments, isLoading } = useAppointmentsByDay(dateStr, barberId || undefined);

  const hoursGrid = useMemo(() => Array.from({ length: 12 }).map((_, i) => 8 + i), []);

  return (
    <div className="space-y-[var(--spacing-md)]">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-admin-text-muted)]">
            OPERACIONAL
          </div>
          <h1 className="mt-1 text-2xl font-mono font-semibold">Agenda</h1>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => setDate(nextDay(date, -1))} aria-label="Dia anterior">
            <ChevronLeft size={16} />
          </Button>
          <div className="px-3 py-1.5 rounded-[var(--radius-md)] border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] font-mono text-sm">
            {date.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}
          </div>
          <Button variant="outline" size="icon" onClick={() => setDate(nextDay(date, 1))} aria-label="Proximo dia">
            <ChevronRight size={16} />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setDate(new Date())}>
            Hoje
          </Button>
          <Select value={barberId} onChange={(e) => setBarberId(e.target.value)} className="w-48">
            <option value="">Todos os barbeiros</option>
            {barbers?.map((b) => (
              <option key={b.id} value={b.id}>
                {b.displayName}
              </option>
            ))}
          </Select>
          <Button><Plus size={14} /> Novo</Button>
        </div>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>
            {appointments?.length ?? 0} agendamentos
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : appointments?.length === 0 ? (
            <div className="p-12 text-center text-sm text-[var(--color-admin-text-muted)]">
              Nenhum agendamento para este dia.
            </div>
          ) : (
            <div className="grid grid-cols-[80px_1fr] divide-y divide-[var(--color-admin-border)]">
              {hoursGrid.map((hour) => {
                const slots = appointments?.filter((a) => new Date(a.startAt).getHours() === hour) ?? [];
                return (
                  <div key={hour} className="contents">
                    <div className="p-3 text-right font-mono text-xs text-[var(--color-admin-text-muted)] border-r border-[var(--color-admin-border)] bg-[var(--color-admin-surface-muted)]">
                      {String(hour).padStart(2, '0')}:00
                    </div>
                    <div className="p-2 min-h-[60px] space-y-1">
                      {slots.map((a) => (
                        <AppointmentRow key={a.id} appointment={a} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function AppointmentRow({ appointment }: { appointment: NonNullable<ReturnType<typeof useAppointmentsByDay>['data']>[number] }) {
  const actions = useAppointmentAction(appointment.id);
  const cancel = useCancelAppointment();
  return (
    <div className="flex items-center gap-3 p-2 rounded-[var(--radius-md)] border border-[var(--color-admin-border)] hover:bg-[var(--color-admin-surface-hover)]">
      <div className="font-mono text-sm font-medium w-16">
        {new Date(appointment.startAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium truncate">{appointment.clientName}</div>
        <div className="text-xs text-[var(--color-admin-text-muted)] truncate">
          {appointment.services.map((s) => s.serviceName).join(' + ')} &middot; {appointment.barberName}
        </div>
      </div>
      <Badge variant={STATUS_VARIANT[appointment.status]}>{appointment.status}</Badge>
      <div className="font-mono text-sm font-semibold w-20 text-right">
        {formatCurrency(appointment.totalPrice)}
      </div>
      <div className="flex gap-1">
        {appointment.status === 'SCHEDULED' && (
          <Button size="xs" variant="outline" onClick={() => actions.confirm.mutate()}>
            Confirmar
          </Button>
        )}
        {appointment.status === 'CONFIRMED' && (
          <Button size="xs" variant="outline" onClick={() => actions.start.mutate()}>
            Iniciar
          </Button>
        )}
        {appointment.status === 'IN_PROGRESS' && (
          <Button size="xs" variant="outline" onClick={() => actions.complete.mutate()}>
            Concluir
          </Button>
        )}
        {['SCHEDULED', 'CONFIRMED'].includes(appointment.status) && (
          <Button size="xs" variant="ghost" onClick={() => cancel.mutate({ id: appointment.id })}>
            Cancelar
          </Button>
        )}
      </div>
    </div>
  );
}
