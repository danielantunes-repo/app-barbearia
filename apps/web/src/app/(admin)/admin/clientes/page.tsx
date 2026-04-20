'use client';

import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Modal, Skeleton } from '@dap-barber/ui';
import { Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { formatCurrency, formatPhone } from '@/lib/format';
import { useClients, useCreateClient } from '@/hooks/use-clients';

export default function ClientesPage() {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const { data: clients, isLoading } = useClients(search);
  const createClient = useCreateClient();

  const [form, setForm] = useState({ name: '', email: '', phone: '', notes: '' });
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await createClient.mutateAsync({
      name: form.name,
      email: form.email || undefined,
      phone: form.phone,
      notes: form.notes || undefined,
    });
    setForm({ name: '', email: '', phone: '', notes: '' });
    setModalOpen(false);
  };

  return (
    <div className="space-y-[var(--spacing-md)]">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-admin-text-muted)]">
            CRM
          </div>
          <h1 className="mt-1 text-2xl font-mono font-semibold">Clientes</h1>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus size={14} /> Novo cliente
        </Button>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Lista</CardTitle>
          <div className="relative w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-admin-text-muted)]" />
            <Input
              className="pl-9"
              placeholder="Buscar por nome, email ou telefone"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-hidden">
          {isLoading ? (
            <div className="p-6 space-y-2">
              {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-10" />)}
            </div>
          ) : clients?.length === 0 ? (
            <div className="p-12 text-center text-sm text-[var(--color-admin-text-muted)]">
              Nenhum cliente encontrado.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-[var(--color-admin-surface-muted)]">
                <tr>
                  <th className="text-left px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">Nome</th>
                  <th className="text-left px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">Telefone</th>
                  <th className="text-left px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">Email</th>
                  <th className="text-right px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">Visitas</th>
                  <th className="text-right px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">Gasto</th>
                </tr>
              </thead>
              <tbody>
                {clients?.map((c) => (
                  <tr key={c.id} className="border-t border-[var(--color-admin-border)] hover:bg-[var(--color-admin-surface-hover)]">
                    <td className="px-4 py-3">
                      <Link href={`/admin/clientes/${c.id}`} className="font-medium hover:underline">
                        {c.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{formatPhone(c.phone)}</td>
                    <td className="px-4 py-3 text-[var(--color-admin-text-secondary)]">{c.email ?? '-'}</td>
                    <td className="px-4 py-3 text-right font-mono">{c.totalVisits}</td>
                    <td className="px-4 py-3 text-right font-mono">{formatCurrency(c.totalSpent)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Novo cliente"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button type="submit" form="new-client-form" loading={createClient.isPending}>Salvar</Button>
          </>
        }
      >
        <form id="new-client-form" onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" required>Nome</Label>
            <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone" required>Telefone</Label>
              <Input id="phone" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Observacoes</Label>
            <Input id="notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
