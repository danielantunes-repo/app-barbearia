export class RegisterClientCommand {
  constructor(
    public readonly email: string,
    public readonly password: string,
    public readonly name: string,
    public readonly phone: string,
    public readonly barbershopSlug?: string,
  ) {}
}
