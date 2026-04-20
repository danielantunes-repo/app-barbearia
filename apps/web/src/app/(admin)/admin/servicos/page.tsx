'use client';

import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Modal, Select, Skeleton } from '@dap-barber/ui';
import { Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ServiceCategory } from '@dap-barber/shared-types';

import { formatCurrency } from '@/lib/format';
import { useCreateService, useDeleteService, useServices } from '@/hooks/use-services';

const CATEGORIES: { value: ServiceCategory; label: string }[] = [
  { value: 'HAIRCUT', label: 'Corte' },
  { value: 'BEARD', label: 'Barba' },
  { value: 'COMBO', label: 'Combo' },
  { value: 'TREATMENT', label: 'Tratamento' },
  { value: 'COLOR', label: 'Coloracao' },
  { value: 'OTHER', label: 'Outro' },
];

export default function ServicosPage() {
  const { data: services, isLoading } = useServices();
  const createService = useCreateService();
  const deleteService = useDeleteService();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    type: 'HAIRCUT' as ServiceCategory,
    price: '',
    durationMin: '',
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await createService.mutateAsync({
      name: form.name,
      description: form.description || undefined,
      type: form.type,
      price: Number(form.price),
      durationMin: Number(form.durationMin),
    });
    setForm({ name: '', description: '', type: 'HAIRCUT', price: '', durationMin: '' });
    setModalOpen(false);
  };

  return (
    <div className="space-y-[var(--spacing-md)]">
      <header className="flex items-end justify-between">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-admin-text-muted)]">
            CATALOGO
          </div>
          <h1 className="mt-1 text-2xl font-mono font-semibold">Servicos</h1>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus size={14} /> Novo servico
        </Button>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Lista de servicos</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10" />)}</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-[var(--color-admin-surface-muted)]">
                <tr>
                  <th className="text-left px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">Nome</th>
                  <th className="text-left px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">Tipo</th>
                  <th className="text-right px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">Duracao</th>
                  <th className="text-right px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">Preco</th>
                  <th className="text-right px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">Status</th>
                  <th className="w-10"></th>
                </tr>
              </thead>
              <tbody>
                {services?.map((s) => (
                  <tr key={s.id} className="border-t border-[var(--color-admin-border)] hover:bg-[var(--color-admin-surface-hover)]">
                    <td className="px-4 py-3">
                      <div className="font-medium">{s.name}</div>
                      {s.description && <div className="text-xs text-[var(--color-admin-text-muted)]">{s.description}</div>}
                    </td>
                    <td className="px-4 py-3"><Badge variant="neutral">{s.type}</Badge></td>
                    <td className="px-4 py-3 text-right font-mono">{s.durationMin} min</td>
                    <td className="px-4 py-3 text-right font-mono font-semibold">{formatCurrency(s.price)}</td>
                    <td className="px-4 py-3 text-right"><Badge variant={s.active ? 'success' : 'neutral'}>{s.active ? 'ATIVO' : 'INATIVO'}</Badge></td>
                    <td className="px-2 text-right">
                      <Button size="xs" variant="ghost" onClick={() => deleteService.mutate(s.id)}>
                        &times;
                      </Button>
                    </td>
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
        title="Novo servico"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button type="submit" form="new-service-form" loading={createService.isPending}>Salvar</Button>
          </>
        }
      >
        <form id="new-service-form" onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="s-name" required>Nome</Label>
            <Input id="s-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="s-desc">Descricao</Label>
            <Input id="s-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="s-type">Tipo</Label>
              <Select id="s-type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as ServiceCategory })}>
                {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="s-price" required>Preco (R$)</Label>
              <Input id="s-price" type="number" step="0.01" min="0" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="s-dur" required>Duracao (min)</Label>
              <Input id="s-dur" type="number" min="5" required value={form.durationMin} onChange={(e) => setForm({ ...form, durationMin: e.target.value })} />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
