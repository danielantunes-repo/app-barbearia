# Projeto Dap Barber

## Visao

SaaS multi-tenant para barbearias que querem profissionalizar agendamento, operacao de caixa e analise de performance sem depender de planilha ou caderno.

## Publico

- **Dono (OWNER):** ve tudo, configura barbearia, cria equipe, acessa relatorios
- **Admin (ADMIN):** gestao operacional, sem configuracoes sensiveis
- **Barbeiro (BARBER):** agenda, clientes (view), caixa das proprias comandas
- **Cliente (CLIENT):** agenda online, historico, fidelidade

## Core loop

1. Dono cadastra barbearia + equipe + servicos
2. Clientes agendam via link publico `/book/[slug]` (sem login) ou pelo portal
3. Barbeiro/admin gerencia agenda no dia
4. Ao atender, abre comanda -> adiciona itens -> registra pagamento (PIX/cartao)
5. Sistema calcula comissao automaticamente + acumula fidelidade do cliente
6. Relatorio semanal/mensal mostra ranking de barbeiros e servicos

## Entidades principais

| Entidade | Notas |
|----------|-------|
| Barbershop | Tenant root; tem slug publico unico |
| User | Acesso generico (OWNER/ADMIN/BARBER/CLIENT) |
| Barber | Profile vinculado a User + schedule semanal + services[] |
| Client | CRM vinculado (ou nao) a User; totalVisits, totalSpent, loyaltyPoints |
| Service | Catalogo com categoria, preco, duracao |
| Appointment | State machine: SCHEDULED -> CONFIRMED -> IN_PROGRESS -> COMPLETED |
| Transaction | Comanda: OPEN -> PAID/CANCELLED; 1 pagamento ou mais |
| Payment | PIX, credit_card, debit_card, cash, other |
| LoyaltyRule | pointsPerReal + freeServiceAfter |
| AuditLog | Quem fez o que (generico) |

## Regras de negocio importantes

- **Overlap de agenda:** dois agendamentos do mesmo barbeiro em horarios que se sobrepoem sao rejeitados
- **Estados de appointment:** so pode cancelar se estiver SCHEDULED ou CONFIRMED; nao pode editar depois de COMPLETED
- **Fechamento de comanda:** quando `sum(payments) >= total`, a transaction vira PAID e o appointment vinculado vira COMPLETED automaticamente
- **Comissao:** calculada sobre o `subtotal` da comanda no momento do pagamento, com base em `commissionRate` do barbeiro
- **Fidelidade:** 1 ponto por R$ 1,00 gasto (configuravel por barbearia)
- **Multi-tenant:** toda query filtra por `barbershopId` do usuario autenticado
- **Soft delete:** em todas as entidades principais (`deletedAt`), queries sempre filtram `deletedAt: null`

## Fluxo de agendamento publico (sem login)

1. Cliente acessa `/book/minha-barbearia`
2. Step 1: escolhe servicos (multiseleção)
3. Step 2: escolhe barbeiro (ou "qualquer")
4. Step 3: escolhe data -> sistema calcula slots disponiveis (15min de step, respeita agenda do barbeiro)
5. Step 4: informa nome + telefone + email (cria Client automaticamente)
6. Confirmacao

## O que esta pronto (v1.0)

- Autenticacao completa (JWT + refresh + Google OAuth)
- Multi-tenant (cada OWNER tem uma barbearia)
- 9 modulos de dominio no backend (DDD + CQRS hibrido)
- Dashboard admin com 7 paginas funcionais
- Booking publico wizard
- Dashboard basico do cliente logado
- Seed com dados demo
- Design system OKLCH com 3 temas (dia/por-do-sol/noite)

## Roadmap

- [ ] Upload de imagens (avatars, logo, capa, fotos de servico)
- [ ] Integracao real com PIX (PSP como Stark, Pagar.me)
- [ ] Notificacoes (email + SMS + push) para lembrete de agendamento
- [ ] App PWA para clientes (manifest + service worker)
- [ ] Relatorio em PDF
- [ ] Multi-barbearia por OWNER (holding de barbearias)
- [ ] Agenda recorrente
- [ ] Lista de espera
- [ ] Avaliacao pos-atendimento

## Nao faz parte (ainda)

- Estoque de produtos
- Gestao de despesas/saidas de caixa
- Integracao com delivery
- Controle de ponto dos barbeiros
