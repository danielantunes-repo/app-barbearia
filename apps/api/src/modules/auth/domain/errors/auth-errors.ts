import { DomainError } from '@dap-barber/domain';

export class InvalidCredentialsError extends DomainError {
  readonly code = 'INVALID_CREDENTIALS';
  readonly status = 401;
  constructor() {
    super('Email ou senha invalidos');
  }
}

export class EmailAlreadyInUseError extends DomainError {
  readonly code = 'EMAIL_ALREADY_IN_USE';
  readonly status = 409;
  constructor() {
    super('Este email ja esta em uso');
  }
}

export class BarbershopSlugTakenError extends DomainError {
  readonly code = 'BARBERSHOP_SLUG_TAKEN';
  readonly status = 409;
  constructor(slug: string) {
    super(`Slug de barbearia indisponivel: ${slug}`);
  }
}

export class RefreshTokenInvalidError extends DomainError {
  readonly code = 'REFRESH_TOKEN_INVALID';
  readonly status = 401;
  constructor() {
    super('Refresh token invalido ou expirado');
  }
}

export class UserSuspendedError extends DomainError {
  readonly code = 'USER_SUSPENDED';
  readonly status = 403;
  constructor() {
    super('Usuario suspenso');
  }
}
