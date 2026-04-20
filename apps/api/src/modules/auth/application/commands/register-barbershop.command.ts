export class RegisterBarbershopCommand {
  constructor(
    public readonly ownerEmail: string,
    public readonly ownerPassword: string,
    public readonly ownerName: string,
    public readonly barbershopName: string,
    public readonly barbershopSlug: string,
    public readonly phone?: string,
  ) {}
}
