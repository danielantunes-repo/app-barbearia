export class UpdateMeCommand {
  constructor(
    public readonly userId: string,
    public readonly data: {
      name?: string;
      phone?: string;
      avatarUrl?: string;
    },
  ) {}
}
