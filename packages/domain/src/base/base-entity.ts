import { generateUuid } from '../utils/uuid';

export abstract class BaseEntity<TId extends string = string> {
  protected readonly _id: TId;
  protected readonly _createdAt: Date;
  protected _updatedAt: Date;
  protected _deletedAt: Date | null;

  protected constructor(props: { id?: TId; createdAt?: Date; updatedAt?: Date; deletedAt?: Date | null }) {
    this._id = (props.id ?? (generateUuid() as TId));
    this._createdAt = props.createdAt ?? new Date();
    this._updatedAt = props.updatedAt ?? new Date();
    this._deletedAt = props.deletedAt ?? null;
  }

  get id(): TId {
    return this._id;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  get deletedAt(): Date | null {
    return this._deletedAt;
  }

  get isDeleted(): boolean {
    return this._deletedAt !== null;
  }

  protected touch(): void {
    this._updatedAt = new Date();
  }

  softDelete(): void {
    if (this._deletedAt) return;
    this._deletedAt = new Date();
    this.touch();
  }

  restore(): void {
    this._deletedAt = null;
    this.touch();
  }

  equals(other?: BaseEntity<TId>): boolean {
    if (!other) return false;
    return this._id === other._id;
  }
}
