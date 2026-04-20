'use client';

import { Badge, Button, Card, CardContent, Input, Label, Skeleton } from '@dap-barber/ui';
import { Check, ChevronRight } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import type { AvailableSlot } from '@dap-barber/shared-types';

import { formatCurrency, toYMD } from '@/lib/format';
import { useCreatePublicAppointment, usePublicAvailableSlots } from '@/hooks/use-appointments';
import { useBarbershopBySlug } from '@/hooks/use-barbershop';
import { usePublicBarbers } from '@/hooks/use-barbers';
import { usePublicServices } from '@/hooks/use-services';

type Step = 1 | 2 | 3 | 4 | 5;

export default function BookingPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: barbershop } = useBarbershopBySlug(slug);
  const { data: services } = usePublicServices(slug);
  const { data: barbers } = usePublicBarbers(slug);

  const [step, setStep] = useState<Step>(1);
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [selectedBarberId, setSelectedBarberId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(toYMD(new Date()));
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);
  const [clientForm, setClientForm] = useState({ name: '', phone: '', email: '' });
  const [confirmation, setConfirmation] = useState<{ id: string; startAt: string } | null>(null);

  const { data: slots, isFetching } = usePublicAvailableSlots(
    slug,
    step >= 3 && selectedServiceIds.length
      ? { serviceIds: selectedServiceIds, date: selectedDate, barberId: selectedBarberId || undefined }
      : null,
  );
  const createAppointment = useCreatePublicAppointment(slug);

  const selectedServices = services?.filter((s) => selectedServiceIds.includes(s.id)) ?? [];
  const total = selectedServices.reduce((s, srv) => s + srv.price, 0);
  const duration = selectedServices.reduce((s, srv) => s + srv.durationMin, 0);

  const submit = async () => {
    if (!selectedSlot) return;
    const result = await createAppointment.mutateAsync({
      barberId: selectedSlot.barberId,
      clientName: clientForm.name,
      clientPhone: clientForm.phone,
      clientEmail: clientForm.email || undefined,
      serviceIds: selectedServiceIds,
      startAt: selectedSlot.start,
    });
    setConfirmation({ id: result.id, startAt: result.startAt });
    setStep(5);
  };

  if (!barbershop) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Skeleton className="h-32 w-64" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-admin-bg)] py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-8">
        <header className="text-center">
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-admin-text-muted)]">
            AGENDAMENTO ONLINE
          </div>
          <h1 className="mt-2 text-3xl font-mono font-semibold">{barbershop.name}</h1>
          {barbershop.description && (
            <p className="mt-2 text-sm text-[var(--color-admin-text-secondary)]">{barbershop.description}</p>
          )}
        </header>

        <Stepper step={step} />

        <Card>
          <CardContent className="p-[var(--spacing-md)]">
            {step === 1 && (
              <Section title="Escolha os servicos" action={
                <Button disabled={!selectedServiceIds.length} onClick={() => setStep(2)}>
                  Continuar <ChevronRight size={14} />
                </Button>
              }>
                {!services ? (
                  <Skeleton className="h-32" />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {services.map((s) => {
                      const selected = selectedServiceIds.includes(s.id);
                      return (
                        <button
                          type="button"
                          key={s.id}
                          onClick={() =>
                            setSelectedServiceIds((prev) =>
                              prev.includes(s.id) ? prev.filter((x) => x !== s.id) : [...prev, s.id],
                            )
                          }
                          className={
                            'p-4 rounded-[var(--radius-md)] border text-left transition-colors ' +
                            (selected
                              ? 'border-[var(--color-admin-primary)] bg-[var(--color-admin-surface-muted)]'
                              : 'border-[var(--color-admin-border)] hover:bg-[var(--color-admin-surface-hover)]')
                          }
                        >
                          <div className="flex items-start justify-between">
                            <div className="font-medium">{s.name}</div>
                            {selected ? <Check size={16} className="text-[var(--color-admin-success)]" /> : null}
                          </div>
                          {s.description && (
                            <div className="text-xs text-[var(--color-admin-text-muted)] mt-1">{s.description}</div>
                          )}
                          <div className="mt-3 flex items-center justify-between">
                            <span className="text-xs text-[var(--color-admin-text-muted)]">{s.durationMin} min</span>
                            <span className="font-mono font-semibold">{formatCurrency(s.price)}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </Section>
            )}

            {step === 2 && (
              <Section title="Escolha o barbeiro" action={
                <div className="flex gap-2">
                  <Button variant="ghost" onClick={() => setStep(1)}>Voltar</Button>
                  <Button onClick={() => setStep(3)}>Continuar</Button>
                </div>
              }>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <BarberOption selected={!selectedBarberId} onClick={() => setSelectedBarberId('')} displayName="Qualquer barbeiro" bio="Vou escolher pelo horario disponivel" />
                  {barbers?.map((b) => (
                    <BarberOption
                      key={b.id}
                      selected={selectedBarberId === b.id}
                      onClick={() => setSelectedBarberId(b.id)}
                      displayName={b.displayName}
                      bio={b.bio}
                      rating={b.rating}
                    />
                  ))}
                </div>
              </Section>
            )}

            {step === 3 && (
              <Section title="Escolha data e horario" action={
                <div className="flex gap-2">
                  <Button variant="ghost" onClick={() => setStep(2)}>Voltar</Button>
                  <Button disabled={!selectedSlot} onClick={() => setStep(4)}>Continuar</Button>
                </div>
              }>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Label>Data</Label>
                    <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="w-48" />
                  </div>

                  {isFetching ? (
                    <Skeleton className="h-48" />
                  ) : slots?.length === 0 ? (
                    <p className="text-sm text-[var(--color-admin-text-muted)]">Sem horarios disponiveis neste dia.</p>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {slots?.map((slot) => {
                        const selected = selectedSlot?.start === slot.start && selectedSlot?.barberId === slot.barberId;
                        return (
                          <button
                            key={slot.start + slot.barberId}
                            type="button"
                            onClick={() => setSelectedSlot(slot)}
                            className={
                              'p-2 rounded-[var(--radius-md)] border text-center transition-colors ' +
                              (selected
                                ? 'border-[var(--color-admin-primary)] bg-[var(--color-admin-primary)] text-[var(--color-admin-primary-text)]'
                                : 'border-[var(--color-admin-border)] hover:bg-[var(--color-admin-surface-hover)]')
                            }
                          >
                            <div className="font-mono font-semibold">
                              {new Date(slot.start).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                            </div>
                            <div className="text-[10px] opacity-70 truncate">{slot.barberName}</div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </Section>
            )}

            {step === 4 && (
              <Section title="Seus dados" action={
                <div className="flex gap-2">
                  <Button variant="ghost" onClick={() => setStep(3)}>Voltar</Button>
                  <Button
                    onClick={submit}
                    loading={createAppointment.isPending}
                    disabled={!clientForm.name || !clientForm.phone}
                  >
                    Confirmar agendamento
                  </Button>
                </div>
              }>
                <div className="space-y-4">
                  <Summary
                    services={selectedServices}
                    total={total}
                    duration={duration}
                    slot={selectedSlot}
                  />

                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label required>Nome</Label>
                      <Input value={clientForm.name} onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label required>Telefone</Label>
                        <Input value={clientForm.phone} onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Email</Label>
                        <Input type="email" value={clientForm.email} onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })} />
                      </div>
                    </div>
                  </div>
                </div>
              </Section>
            )}

            {step === 5 && confirmation && (
              <div className="text-center py-8 space-y-4">
                <div className="mx-auto w-12 h-12 rounded-full bg-[var(--color-admin-success-soft)] flex items-center justify-center">
                  <Check size={24} className="text-[var(--color-admin-success)]" />
                </div>
                <h2 className="text-2xl font-mono font-semibold">Agendamento confirmado</h2>
                <p className="text-sm text-[var(--color-admin-text-secondary)]">
                  {new Date(confirmation.startAt).toLocaleString('pt-BR', {
                    dateStyle: 'full',
                    timeStyle: 'short',
                  })}
                </p>
                <Badge variant="success">Codigo: {confirmation.id.slice(0, 8).toUpperCase()}</Badge>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Stepper({ step }: { step: Step }) {
  const steps = ['Servicos', 'Barbeiro', 'Horario', 'Dados', 'Feito'];
  return (
    <ol className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider">
      {steps.map((label, i) => {
        const n = (i + 1) as Step;
        const active = step === n;
        const done = step > n;
        return (
          <li key={label} className="flex-1 flex items-center gap-2">
            <div
              className={
                'w-6 h-6 rounded-full flex items-center justify-center border ' +
                (done
                  ? 'bg-[var(--color-admin-success)] border-[var(--color-admin-success)] text-white'
                  : active
                    ? 'bg-[var(--color-admin-primary)] border-[var(--color-admin-primary)] text-[var(--color-admin-primary-text)]'
                    : 'border-[var(--color-admin-border)] text-[var(--color-admin-text-muted)]')
              }
            >
              {done ? <Check size={12} /> : n}
            </div>
            <span className={active ? 'text-[var(--color-admin-text)]' : 'text-[var(--color-admin-text-muted)]'}>
              {label}
            </span>
            {i < steps.length - 1 && <div className="flex-1 h-px bg-[var(--color-admin-border)]" />}
          </li>
        );
      })}
    </ol>
  );
}

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-mono text-lg font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}

function BarberOption({ selected, onClick, displayName, bio, rating }: { selected: boolean; onClick: () => void; displayName: string; bio?: string | null; rating?: number }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        'p-4 rounded-[var(--radius-md)] border text-left transition-colors ' +
        (selected
          ? 'border-[var(--color-admin-primary)] bg-[var(--color-admin-surface-muted)]'
          : 'border-[var(--color-admin-border)] hover:bg-[var(--color-admin-surface-hover)]')
      }
    >
      <div className="flex items-start justify-between">
        <div className="font-medium">{displayName}</div>
        {rating !== undefined && rating > 0 && (
          <Badge variant="accent">{rating.toFixed(1)}</Badge>
        )}
      </div>
      {bio && <div className="text-xs text-[var(--color-admin-text-muted)] mt-1">{bio}</div>}
    </button>
  );
}

function Summary({ services, total, duration, slot }: { services: { name: string; price: number }[]; total: number; duration: number; slot: AvailableSlot | null }) {
  if (!slot) return null;
  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--color-admin-border)] p-4 bg-[var(--color-admin-surface-muted)]">
      <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-admin-text-muted)] mb-2">
        Resumo
      </div>
      <ul className="text-sm space-y-1 mb-3">
        {services.map((s) => (
          <li key={s.name} className="flex justify-between">
            <span>{s.name}</span>
            <span className="font-mono">{formatCurrency(s.price)}</span>
          </li>
        ))}
      </ul>
      <div className="pt-3 border-t border-[var(--color-admin-border)] text-sm">
        <div className="flex justify-between text-[var(--color-admin-text-muted)]">
          <span>Data</span>
          <span>{new Date(slot.start).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</span>
        </div>
        <div className="flex justify-between text-[var(--color-admin-text-muted)]">
          <span>Barbeiro</span>
          <span>{slot.barberName}</span>
        </div>
        <div className="flex justify-between text-[var(--color-admin-text-muted)]">
          <span>Duracao</span>
          <span>{duration} min</span>
        </div>
        <div className="flex justify-between font-semibold mt-2 text-base">
          <span>Total</span>
          <span className="font-mono">{formatCurrency(total)}</span>
        </div>
      </div>
    </div>
  );
}
