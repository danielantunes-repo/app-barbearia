'use client';

import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Skeleton } from '@dap-barber/ui';
import { useEffect, useState, type FormEvent } from 'react';

import { useCurrentBarbershop, useUpdateBarbershop } from '@/hooks/use-barbershop';

export default function ConfiguracoesPage() {
  const { data, isLoading } = useCurrentBarbershop();
  const update = useUpdateBarbershop();
  const [form, setForm] = useState({ name: '', description: '', email: '', phone: '', city: '', state: '' });

  useEffect(() => {
    if (data) {
      setForm({
        name: data.name,
        description: data.description ?? '',
        email: data.email ?? '',
        phone: data.phone ?? '',
        city: data.city ?? '',
        state: data.state ?? '',
      });
    }
  }, [data]);

  if (isLoading || !data) return <Skeleton className="h-96" />;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    update.mutate({
      name: form.name,
      description: form.description || undefined,
      email: form.email || undefined,
      phone: form.phone || undefined,
      city: form.city || undefined,
      state: form.state || undefined,
    });
  };

  return (
    <div className="space-y-[var(--spacing-md)]">
      <header>
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-admin-text-muted)]">
          AJUSTES
        </div>
        <h1 className="mt-1 text-2xl font-mono font-semibold">Configuracoes</h1>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Barbearia</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4 max-w-2xl">
            <div className="space-y-2">
              <Label htmlFor="name" required>Nome</Label>
              <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="desc">Descricao</Label>
              <Input id="desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Telefone</Label>
                <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">Cidade</Label>
                <Input id="city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">UF</Label>
                <Input id="state" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} maxLength={2} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>URL publica de agendamento</Label>
              <div className="flex items-center gap-2 font-mono text-sm">
                <code className="px-2 py-1 rounded-[var(--radius-sm)] bg-[var(--color-admin-surface-muted)]">
                  /book/{data.slug}
                </code>
              </div>
            </div>
            <div className="pt-2">
              <Button type="submit" loading={update.isPending}>Salvar</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
