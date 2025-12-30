import { TodoEntity } from '../../domain/entities/todo.entity';

export interface ITodoRepository {
  findById(id: string): Promise<TodoEntity | null>;
  findAllByAuthId(authId: string): Promise<TodoEntity[]>;
  create(todo: TodoEntity): Promise<TodoEntity>;
  update(todo: TodoEntity): Promise<TodoEntity>;
  delete(id: string): Promise<void>;
}
