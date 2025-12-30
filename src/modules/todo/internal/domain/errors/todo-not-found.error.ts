import { TodoError } from './todo.error';

export class TodoNotFoundError extends TodoError {
  constructor(id: string) {
    super(`Todo with id "${id}" not found`);
    this.name = 'TodoNotFoundError';
  }
}
