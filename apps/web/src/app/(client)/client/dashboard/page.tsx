'use client';

import { Badge, Button, Card, CardContent, CardHeader, CardTitle, StatCard } from '@dap-barber/ui';
import { Award, Calendar, ExternalLink } from 'lucide-react';
import Link from 'next/link';

import { useMe } from '@/hooks/use-auth';
import { useAuthStore } from '@/stores/auth.store';

export default function ClientDashboardPage() {
  const { data: me } = useMe();
  const user = useAuthStore((s) => s.user);
  const barbershopSlug = user?.barbershopSlug;

  return (
    <div className="space-y-[var(--spacing-md)]">
      <header>
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-admin-text-muted)]">
          BEM VINDO
        </div>
        <h1 className="mt-1 text-2xl font-mono font-semibold">{me?.name ?? '-'}</h1>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-[var(--spacing-sm)]">
        <StatCard label="Proximo agendamento" value="-" icon={Calendar} />
        <StatCard label="Visitas totais" value="-" accent="info" />
        <StatCard label="Pontos de fidelidade" value="-" accent="success" icon={Award} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Agendar servico</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-[var(--color-admin-text-secondary)]">
            Escolha servicos, barbeiro e horario. Confirmacao imediata.
          </p>
          {barbershopSlug ? (
            <Button onClick={() => { window.location.href = `/book/${barbershopSlug}`; }}>
              <ExternalLink size={14} /> Abrir agendamento
            </Button>
          ) : (
            <Link href="/book" className="text-sm underline">
              Abrir pagina publica
            </Link>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Historico</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyHistory />
        </CardContent>
      </Card>
    </div>
  );
}

function EmptyHistory() {
  return (
    <div className="flex flex-col items-center text-center py-8">
      <Badge variant="neutral">EM BREVE</Badge>
      <p className="mt-3 text-sm text-[var(--color-admin-text-muted)]">
        Seu historico de agendamentos aparecera aqui depois do primeiro atendimento.
      </p>
    </div>
  );
}

