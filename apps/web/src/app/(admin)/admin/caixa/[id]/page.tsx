'use client';

import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Select, Skeleton } from '@dap-barber/ui';
import { QrCode } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import type { PaymentMethod } from '@dap-barber/shared-types';

import { formatCurrency, formatDateTime } from '@/lib/format';
import { useAddItem, useRegisterPayment, useTransaction } from '@/hooks/use-cash-register';

const METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'PIX', label: 'PIX' },
  { value: 'CREDIT_CARD', label: 'Cartao credito' },
  { value: 'DEBIT_CARD', label: 'Cartao debito' },
  { value: 'CASH', label: 'Dinheiro' },
  { value: 'OTHER', label: 'Outro' },
];

export default function CaixaDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { data: tx, isLoading } = useTransaction(id);
  const addItem = useAddItem(id);
  const registerPayment = useRegisterPayment(id);

  const [itemForm, setItemForm] = useState({ description: '', price: '', quantity: '1' });
  const [payForm, setPayForm] = useState({ method: 'PIX' as PaymentMethod, amount: '' });

  const submitItem = (e: FormEvent) => {
    e.preventDefault();
    if (!itemForm.description || !itemForm.price) return;
    addItem.mutate({
      description: itemForm.description,
      unitPrice: Number(itemForm.price),
      quantity: Number(itemForm.quantity || 1),
    });
    setItemForm({ description: '', price: '', quantity: '1' });
  };

  const submitPayment = (e: FormEvent) => {
    e.preventDefault();
    if (!payForm.amount) return;
    registerPayment.mutate({ method: payForm.method, amount: Number(payForm.amount) });
    setPayForm({ method: 'PIX', amount: '' });
  };

  if (isLoading || !tx) return <Skeleton className="h-96" />;

  return (
    <div className="space-y-[var(--spacing-md)]">
      <header className="flex items-end justify-between">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-admin-text-muted)]">
            COMANDA
          </div>
          <h1 className="mt-1 text-2xl font-mono font-semibold">{tx.code}</h1>
          <div className="mt-1 flex items-center gap-2">
            <Badge variant={tx.status === 'OPEN' ? 'warning' : 'success'}>{tx.status}</Badge>
            {tx.clientName && <span className="text-sm text-[var(--color-admin-text-secondary)]">{tx.clientName}</span>}
            {tx.barberName && <span className="text-sm text-[var(--color-admin-text-muted)]">&middot; {tx.barberName}</span>}
          </div>
        </div>
        <div className="text-right">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">TOTAL</div>
          <div className="font-mono text-3xl font-semibold">{formatCurrency(tx.total)}</div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-[var(--spacing-md)]">
        <Card>
          <CardHeader>
            <CardTitle>Itens ({tx.items.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {tx.items.length === 0 ? (
              <p className="text-sm text-[var(--color-admin-text-muted)]">Nenhum item. Adicione abaixo.</p>
            ) : (
              <ul className="space-y-2 mb-4">
                {tx.items.map((i) => (
                  <li key={i.id} className="flex items-center justify-between text-sm border-b border-[var(--color-admin-border)] pb-2 last:border-0">
                    <div>
                      <div className="font-medium">{i.description}</div>
                      <div className="text-[var(--color-admin-text-muted)] text-xs">
                        {i.quantity} &times; {formatCurrency(i.unitPrice)}
                      </div>
                    </div>
                    <div className="font-mono font-semibold">{formatCurrency(i.total)}</div>
                  </li>
                ))}
              </ul>
            )}

            {tx.status === 'OPEN' && (
              <form onSubmit={submitItem} className="space-y-3 pt-3 border-t border-[var(--color-admin-border)]">
                <div className="space-y-2">
                  <Label htmlFor="i-desc">Descricao</Label>
                  <Input id="i-desc" value={itemForm.description} onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })} placeholder="Ex: Corte + Barba" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="i-price">Preco</Label>
                    <Input id="i-price" type="number" step="0.01" value={itemForm.price} onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="i-qty">Qtd</Label>
                    <Input id="i-qty" type="number" min="1" value={itemForm.quantity} onChange={(e) => setItemForm({ ...itemForm, quantity: e.target.value })} />
                  </div>
                </div>
                <Button type="submit" fullWidth variant="outline" loading={addItem.isPending}>
                  Adicionar item
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pagamento</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-[var(--radius-md)] border border-[var(--color-admin-border)] p-3">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">Subtotal</div>
                <div className="font-mono text-lg font-semibold">{formatCurrency(tx.subtotal)}</div>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--color-admin-border)] p-3">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">Pago</div>
                <div className="font-mono text-lg font-semibold">
                  {formatCurrency(tx.payments.reduce((s, p) => s + p.amount, 0))}
                </div>
              </div>
            </div>

            {tx.payments.length > 0 && (
              <ul className="text-xs text-[var(--color-admin-text-secondary)] space-y-1">
                {tx.payments.map((p) => (
                  <li key={p.id} className="flex justify-between">
                    <span>
                      <Badge variant="info">{p.method}</Badge>{' '}
                      <span className="text-[var(--color-admin-text-muted)]">{formatDateTime(p.receivedAt)}</span>
                    </span>
                    <span className="font-mono">{formatCurrency(p.amount)}</span>
                  </li>
                ))}
              </ul>
            )}

            {tx.status === 'OPEN' && (
              <form onSubmit={submitPayment} className="space-y-3 pt-3 border-t border-[var(--color-admin-border)]">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="p-method">Metodo</Label>
                    <Select id="p-method" value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value as PaymentMethod })}>
                      {METHODS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="p-amount">Valor</Label>
                    <Input id="p-amount" type="number" step="0.01" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} />
                  </div>
                </div>
                <Button type="submit" fullWidth loading={registerPayment.isPending}>
                  <QrCode size={14} /> Registrar pagamento
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
