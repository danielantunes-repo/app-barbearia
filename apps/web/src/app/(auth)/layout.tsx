import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex">
      <aside className="hidden lg:flex flex-col justify-between w-1/2 bg-[var(--color-brand-900)] text-[var(--color-brand-50)] p-12">
        <div>
          <div className="font-mono text-xs uppercase tracking-[0.2em] opacity-60">DAP.BARBER</div>
          <h1 className="mt-2 font-mono text-3xl font-semibold">Gestao simples para barbearias que querem crescer.</h1>
        </div>
        <div className="space-y-6">
          <figure className="border-l-2 border-[var(--color-brand-200)] pl-5">
            <blockquote className="font-mono text-sm leading-relaxed opacity-90">
              &ldquo;Antes eu esquecia agendamento, cliente sumia e ninguem sabia pra onde ia o dinheiro.
              Com o Dap virou outra casa: os barbeiros veem a agenda, o caixa bate, e o cliente ainda agenda sozinho pelo celular.&rdquo;
            </blockquote>
            <figcaption className="mt-4 font-mono text-[11px] uppercase tracking-wider opacity-60">
              Ricardo &middot; Barbearia Corte Seco
            </figcaption>
          </figure>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="font-mono text-xl font-semibold">+38%</div>
              <div className="text-[10px] uppercase tracking-wider opacity-60 mt-1">agendamentos</div>
            </div>
            <div>
              <div className="font-mono text-xl font-semibold">-52%</div>
              <div className="text-[10px] uppercase tracking-wider opacity-60 mt-1">no-show</div>
            </div>
            <div>
              <div className="font-mono text-xl font-semibold">10min</div>
              <div className="text-[10px] uppercase tracking-wider opacity-60 mt-1">setup</div>
            </div>
          </div>
        </div>
        <div className="font-mono text-[10px] uppercase tracking-wider opacity-50">
          v1.0 &middot; {new Date().getFullYear()}
        </div>
      </aside>
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
