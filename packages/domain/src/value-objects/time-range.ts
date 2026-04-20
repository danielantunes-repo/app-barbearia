import { ValidationError } from '../errors/common-errors';

import { BaseValueObject } from '../base/base-value-object';

interface TimeRangeProps {
  start: Date;
  end: Date;
}

export class TimeRange extends BaseValueObject<TimeRangeProps> {
  private constructor(props: TimeRangeProps) {
    super(props);
  }

  static create(start: Date, end: Date): TimeRange {
    if (!(start instanceof Date) || !(end instanceof Date)) {
      throw new ValidationError('Start and end must be Date instances');
    }
    if (start.getTime() >= end.getTime()) {
      throw new ValidationError('End must be after start');
    }
    return new TimeRange({ start, end });
  }

  get start(): Date {
    return this.props.start;
  }

  get end(): Date {
    return this.props.end;
  }

  get durationMinutes(): number {
    return Math.floor((this.props.end.getTime() - this.props.start.getTime()) / 60000);
  }

  overlaps(other: TimeRange): boolean {
    return (
      this.props.start.getTime() < other.props.end.getTime() &&
      this.props.end.getTime() > other.props.start.getTime()
    );
  }

  contains(date: Date): boolean {
    return (
      date.getTime() >= this.props.start.getTime() && date.getTime() < this.props.end.getTime()
    );
  }
}
