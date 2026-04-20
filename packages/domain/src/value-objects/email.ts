import { ValidationError } from '../errors/common-errors';

import { BaseValueObject } from '../base/base-value-object';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface EmailProps {
  value: string;
}

export class Email extends BaseValueObject<EmailProps> {
  private constructor(props: EmailProps) {
    super(props);
  }

  static create(value: string): Email {
    const normalized = value.trim().toLowerCase();
    if (!normalized) throw new ValidationError('Email cannot be empty');
    if (!EMAIL_REGEX.test(normalized)) throw new ValidationError('Invalid email format');
    if (normalized.length > 255) throw new ValidationError('Email exceeds 255 characters');
    return new Email({ value: normalized });
  }

  get value(): string {
    return this.props.value;
  }

  toString(): string {
    return this.props.value;
  }
}
