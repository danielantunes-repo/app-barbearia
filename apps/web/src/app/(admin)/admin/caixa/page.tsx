'use client';

import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Skeleton } from '@dap-barber/ui';
import { Plus } from 'lucide-react';
import Link from 'next/link';

import { formatCurrency } from '@/lib/format';
import { useOpenTransaction, useOpenTransactions } from '@/hooks/use-cash-register';

export default function CaixaPage() {
  const { data: open, isLoading } = useOpenTransactions();
  const openTransaction = useOpenTransaction();

  return (
    <div className="space-y-[var(--spacing-md)]">
      <header className="flex items-end justify-between">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-admin-text-muted)]">
            FINANCEIRO
          </div>
          <h1 className="mt-1 text-2xl font-mono font-semibold">Caixa</h1>
          <p className="mt-1 text-sm text-[var(--color-admin-text-secondary)]">
            Comandas abertas. Clique para adicionar itens e registrar pagamento.
          </p>
        </div>
        <Button onClick={() => openTransaction.mutate({})}>
          <Plus size={14} /> Nova comanda
        </Button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[var(--spacing-sm)]">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-48" />)
        ) : open?.length === 0 ? (
          <div className="col-span-full p-12 text-center text-sm text-[var(--color-admin-text-muted)] border border-dashed border-[var(--color-admin-border)] rounded-[var(--radius-lg)]">
            Nenhuma comanda aberta. Comece abrindo uma nova.
          </div>
        ) : (
          open?.map((t) => (
            <Link key={t.id} href={`/admin/caixa/${t.id}`} className="block">
              <Card className="hover:bg-[var(--color-admin-surface-hover)] transition-colors cursor-pointer">
                <CardHeader>
                  <CardTitle className="font-mono">{t.code}</CardTitle>
                  <Badge variant="warning">{t.status}</Badge>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm">
                    <div className="font-medium">{t.clientName ?? 'Cliente avulso'}</div>
                    <div className="text-[var(--color-admin-text-muted)]">{t.barberName ?? 'Sem barbeiro'}</div>
                  </div>
                  <ul className="text-xs text-[var(--color-admin-text-secondary)] space-y-1">
                    {t.items.slice(0, 3).map((i) => (
                      <li key={i.id} className="flex justify-between">
                        <span>{i.description}</span>
                        <span className="font-mono">{formatCurrency(i.total)}</span>
                      </li>
                    ))}
                    {t.items.length > 3 && (
                      <li className="text-[var(--color-admin-text-muted)]">+ {t.items.length - 3} outros</li>
                    )}
                  </ul>
                  <div className="pt-2 border-t border-[var(--color-admin-border)] flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-admin-text-muted)]">Total</span>
                    <span className="font-mono text-lg font-semibold">{formatCurrency(t.total)}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

