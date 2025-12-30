import { TodoError } from './todo.error';

export class InvalidPriorityError extends TodoError {
  constructor(priority: string) {
    super(`Invalid priority "${priority}". Must be one of: low, medium, high`);
    this.name = 'InvalidPriorityError';
  }
}
