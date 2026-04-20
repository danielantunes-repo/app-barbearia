'use client';

import { Button, Input, Label } from '@dap-barber/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

import { useLogin, useRegisterBarbershop } from '@/hooks/use-auth';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    barbershopName: '',
    barbershopSlug: '',
    ownerName: '',
    ownerEmail: '',
    ownerPassword: '',
    phone: '',
  });

  const register = useRegisterBarbershop();
  const login = useLogin();

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((s) => ({ ...s, [key]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await register.mutateAsync({
      ownerEmail: form.ownerEmail,
      ownerPassword: form.ownerPassword,
      ownerName: form.ownerName,
      barbershopName: form.barbershopName,
      barbershopSlug: form.barbershopSlug,
      phone: form.phone || undefined,
    });
    await login.mutateAsync({ email: form.ownerEmail, password: form.ownerPassword });
    router.push('/admin');
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-admin-text-muted)]">
          DAP.BARBER
        </div>
        <h1 className="mt-3 text-3xl font-mono font-semibold">Cadastrar barbearia</h1>
        <p className="mt-2 text-sm text-[var(--color-admin-text-secondary)]">
          Leva 2 minutos. Depois voce pode convidar a equipe e configurar servicos.
        </p>
      </div>

      <form onSubmit={submit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="barbershopName" required>Nome da barbearia</Label>
          <Input id="barbershopName" required value={form.barbershopName} onChange={update('barbershopName')} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="barbershopSlug" required>URL publica (slug)</Label>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-[var(--color-admin-text-muted)]">
              dapbarber.app/
            </span>
            <Input
              id="barbershopSlug"
              required
              pattern="[a-z0-9-]+"
              value={form.barbershopSlug}
              onChange={update('barbershopSlug')}
              placeholder="minha-barbearia"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="ownerName" required>Seu nome</Label>
            <Input id="ownerName" required value={form.ownerName} onChange={update('ownerName')} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Telefone</Label>
            <Input id="phone" value={form.phone} onChange={update('phone')} />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="ownerEmail" required>Email</Label>
          <Input id="ownerEmail" type="email" required value={form.ownerEmail} onChange={update('ownerEmail')} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ownerPassword" required>Senha (6+ caracteres)</Label>
          <Input
            id="ownerPassword"
            type="password"
            required
            minLength={6}
            value={form.ownerPassword}
            onChange={update('ownerPassword')}
          />
        </div>

        {register.isError ? (
          <div className="rounded-[var(--radius-md)] border border-[var(--color-admin-danger)]/30 bg-[var(--color-admin-danger-soft)] px-3 py-2 text-sm text-[var(--color-admin-danger)]">
            Erro ao criar barbearia. Verifique se email e slug nao estao em uso.
          </div>
        ) : null}

        <Button type="submit" fullWidth loading={register.isPending || login.isPending}>
          Criar conta e entrar
        </Button>
      </form>

      <div className="text-center text-sm text-[var(--color-admin-text-secondary)]">
        Ja tem conta?{' '}
        <Link href="/login" className="font-medium text-[var(--color-admin-text)] underline underline-offset-4">
          Entrar
        </Link>
      </div>
    </div>
  );
}
