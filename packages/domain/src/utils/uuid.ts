import { v4 as uuidv4, validate } from 'uuid';

export function generateUuid(): string {
  return uuidv4();
}

export function isValidUuid(value: string): boolean {
  return validate(value);
}
