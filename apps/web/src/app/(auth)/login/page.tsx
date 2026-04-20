'use client';

import { Button, Input, Label } from '@dap-barber/ui';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { useLogin } from '@/hooks/use-auth';

export default function LoginPage() {
  const [email, setEmail] = useState('owner@dapbarber.demo');
  const [password, setPassword] = useState('admin123');
  const login = useLogin();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    login.mutate({ email, password });
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-admin-text-muted)]">
          DAP.BARBER
        </div>
        <h1 className="mt-3 text-3xl font-mono font-semibold">Entrar</h1>
        <p className="mt-2 text-sm text-[var(--color-admin-text-secondary)]">
          Use seu email e senha. Barbeiros, donos e clientes usam o mesmo acesso.
        </p>
      </div>

      <form onSubmit={submit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email" required>Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" required>Senha</Label>
            <Link
              href="#"
              className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-admin-text-muted)] hover:text-[var(--color-admin-text)]"
            >
              Esqueci minha senha
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {login.isError ? (
          <div className="rounded-[var(--radius-md)] border border-[var(--color-admin-danger)]/30 bg-[var(--color-admin-danger-soft)] px-3 py-2 text-sm text-[var(--color-admin-danger)]">
            Email ou senha invalidos
          </div>
        ) : null}

        <Button type="submit" fullWidth loading={login.isPending}>
          Entrar
        </Button>
      </form>

      <div className="text-center text-sm text-[var(--color-admin-text-secondary)]">
        Novo aqui?{' '}
        <Link href="/register" className="font-medium text-[var(--color-admin-text)] underline underline-offset-4">
          Cadastre sua barbearia
        </Link>
      </div>
    </div>
  );
}
