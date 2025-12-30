import { Injectable, Inject } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import type { ITodoRepository } from '../ports/todo.repository.port';
import { TodoEntity } from '../../domain/entities/todo.entity';
import { Priority } from '../../domain/value-objects/priority.vo';
import { TodoNotFoundError } from '../../domain/errors';
import { CreateTodoInput, UpdateTodoInput } from '../../infrastructure/graphql/inputs';

@Injectable()
export class TodoService {
  constructor(
    @Inject('ITodoRepository')
    private readonly todoRepository: ITodoRepository,
  ) {}

  async createTodo(authId: string, input: CreateTodoInput): Promise<TodoEntity> {
    const priority = Priority.create(input.priority ?? 'medium');

    const todo = TodoEntity.create({
      id: uuidv4(),
      authId,
      title: input.title,
      description: input.description,
      priority,
      dueDate: input.dueDate,
    });

    return this.todoRepository.create(todo);
  }

  async getTodoById(authId: string, id: string): Promise<TodoEntity> {
    const todo = await this.todoRepository.findById(id);

    if (!todo || todo.authId !== authId) {
      throw new TodoNotFoundError(id);
    }

    return todo;
  }

  async getAllTodos(authId: string): Promise<TodoEntity[]> {
    return this.todoRepository.findAllByAuthId(authId);
  }

  async updateTodo(authId: string, id: string, input: UpdateTodoInput): Promise<TodoEntity> {
    const existingTodo = await this.todoRepository.findById(id);

    if (!existingTodo || existingTodo.authId !== authId) {
      throw new TodoNotFoundError(id);
    }

    const updatedTodo = existingTodo.update({
      title: input.title,
      description: input.description,
      isCompleted: input.isCompleted,
      priority: input.priority ? Priority.create(input.priority) : undefined,
      dueDate: input.dueDate,
    });

    return this.todoRepository.update(updatedTodo);
  }

  async deleteTodo(authId: string, id: string): Promise<boolean> {
    const existingTodo = await this.todoRepository.findById(id);

    if (!existingTodo || existingTodo.authId !== authId) {
      throw new TodoNotFoundError(id);
    }

    await this.todoRepository.delete(id);
    return true;
  }
}
