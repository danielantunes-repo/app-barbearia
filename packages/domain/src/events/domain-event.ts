import { generateUuid } from '../utils/uuid';

export abstract class DomainEvent {
  readonly id: string;
  readonly occurredAt: Date;
  abstract readonly name: string;

  constructor() {
    this.id = generateUuid();
    this.occurredAt = new Date();
  }

  abstract toJSON(): Record<string, unknown>;
}
