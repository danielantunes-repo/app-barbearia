'use client';

import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Modal, Skeleton } from '@dap-barber/ui';
import { Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { useBarbers, useCreateBarber } from '@/hooks/use-barbers';

export default function BarbeirosPage() {
  const { data: barbers, isLoading } = useBarbers();
  const createBarber = useCreateBarber();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    email: '',
    password: '',
    name: '',
    displayName: '',
    bio: '',
    phone: '',
    commissionRate: '0.5',
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await createBarber.mutateAsync({
      email: form.email,
      password: form.password,
      name: form.name,
      displayName: form.displayName || form.name,
      phone: form.phone || undefined,
      bio: form.bio || undefined,
      commissionRate: Number(form.commissionRate),
    });
    setForm({ email: '', password: '', name: '', displayName: '', bio: '', phone: '', commissionRate: '0.5' });
    setModalOpen(false);
  };

  return (
    <div className="space-y-[var(--spacing-md)]">
      <header className="flex items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-admin-text-muted)]">
            EQUIPE
          </div>
          <h1 className="mt-1 text-2xl font-mono font-semibold">Barbeiros</h1>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus size={14} /> Novo barbeiro
        </Button>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[var(--spacing-sm)]">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-48" />)
        ) : (
          barbers?.map((b) => (
            <Card key={b.id}>
              <CardHeader>
                <CardTitle>{b.displayName}</CardTitle>
                <Badge variant={b.active ? 'success' : 'neutral'}>{b.active ? 'ATIVO' : 'INATIVO'}</Badge>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-[var(--color-admin-text-secondary)]">
                  {b.bio ?? 'Sem bio configurada'}
                </p>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="font-mono text-lg font-semibold">{b.rating.toFixed(1)}</div>
                    <div className="text-[10px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">Rating</div>
                  </div>
                  <div>
                    <div className="font-mono text-lg font-semibold">{b.totalRatings}</div>
                    <div className="text-[10px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">Avals</div>
                  </div>
                  <div>
                    <div className="font-mono text-lg font-semibold">{Math.round(b.commissionRate * 100)}%</div>
                    <div className="text-[10px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">Comissao</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {b.specialties.map((s) => (
                    <Badge key={s} variant="neutral">{s}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Novo barbeiro"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button type="submit" form="new-barber-form" loading={createBarber.isPending}>Criar</Button>
          </>
        }
      >
        <form id="new-barber-form" onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="b-name" required>Nome completo</Label>
              <Input id="b-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="b-display">Nome de exibicao</Label>
              <Input id="b-display" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="b-email" required>Email</Label>
              <Input id="b-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="b-phone">Telefone</Label>
              <Input id="b-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="b-password" required>Senha inicial</Label>
              <Input id="b-password" type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="b-commission">Comissao (0.0 - 1.0)</Label>
              <Input id="b-commission" type="number" step="0.05" min="0" max="1" value={form.commissionRate} onChange={(e) => setForm({ ...form, commissionRate: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="b-bio">Bio</Label>
            <Input id="b-bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
