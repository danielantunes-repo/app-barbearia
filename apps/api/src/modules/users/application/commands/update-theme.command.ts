import type { ThemePreference } from '@dap-barber/shared-types';

export class UpdateThemeCommand {
  constructor(public readonly userId: string, public readonly theme: ThemePreference) {}
}
