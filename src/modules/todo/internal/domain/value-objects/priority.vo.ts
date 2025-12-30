import { InvalidPriorityError } from '../errors/invalid-priority.error';

export type PriorityLevel = 'low' | 'medium' | 'high';

const VALID_PRIORITIES: PriorityLevel[] = ['low', 'medium', 'high'];

export class Priority {
  private constructor(public readonly value: PriorityLevel) {}

  private static isValidPriority(priority: string): priority is PriorityLevel {
    return VALID_PRIORITIES.includes(priority as PriorityLevel);
  }

  static create(priority: string): Priority {
    const lowerPriority = priority.toLowerCase();

    if (!this.isValidPriority(lowerPriority)) {
      throw new InvalidPriorityError(priority);
    }

    return new Priority(lowerPriority);
  }

  toString(): string {
    return this.value;
  }
}
