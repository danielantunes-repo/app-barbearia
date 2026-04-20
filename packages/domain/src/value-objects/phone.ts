import { ValidationError } from '../errors/common-errors';

import { BaseValueObject } from '../base/base-value-object';

interface PhoneProps {
  value: string;
}

export class Phone extends BaseValueObject<PhoneProps> {
  private constructor(props: PhoneProps) {
    super(props);
  }

  static create(value: string): Phone {
    const digitsOnly = value.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 13) {
      throw new ValidationError('Phone must have 10 to 13 digits');
    }
    return new Phone({ value: digitsOnly });
  }

  get value(): string {
    return this.props.value;
  }

  format(): string {
    const v = this.props.value;
    if (v.length === 11) return `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
    if (v.length === 10) return `(${v.slice(0, 2)}) ${v.slice(2, 6)}-${v.slice(6)}`;
    return v;
  }

  toString(): string {
    return this.props.value;
  }
}
