import { Resolver, Mutation, Query, Args, ID } from '@nestjs/graphql';
import { UseFilters, UseGuards } from '@nestjs/common';
import { TodoService } from '../../../application/services/todo.service';
import { CreateTodoInput, UpdateTodoInput } from '../inputs';
import TodoType from '../types/todo.type';
import { TodoExceptionFilter } from '../../filters/todo-exception.filter';
import { TodoEntity } from '../../../domain/entities/todo.entity';
import { AuthGuard, CurrentUser } from '@modules/auth/public';

@Resolver(() => TodoType)
@UseFilters(TodoExceptionFilter)
@UseGuards(AuthGuard)
export default class TodoResolver {
  constructor(private readonly todoService: TodoService) {}

  @Query(() => String, { description: 'Health check for todo service' })
  todoHealth(): string {
    return 'Todo service is running';
  }

  @Query(() => [TodoType], { description: 'Get all todos for the current user' })
  async todos(@CurrentUser('authId') authId: string): Promise<TodoType[]> {
    const todos = await this.todoService.getAllTodos(authId);
    return todos.map(this.mapToType);
  }

  @Query(() => TodoType, { description: 'Get a todo by ID' })
  async todo(
    @CurrentUser('authId') authId: string,
    @Args('id', { type: () => ID }) id: string,
  ): Promise<TodoType> {
    const todo = await this.todoService.getTodoById(authId, id);
    return this.mapToType(todo);
  }

  @Mutation(() => TodoType, { description: 'Create a new todo' })
  async createTodo(
    @CurrentUser('authId') authId: string,
    @Args('input') input: CreateTodoInput,
  ): Promise<TodoType> {
    const todo = await this.todoService.createTodo(authId, input);
    return this.mapToType(todo);
  }

  @Mutation(() => TodoType, { description: 'Update an existing todo' })
  async updateTodo(
    @CurrentUser('authId') authId: string,
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateTodoInput,
  ): Promise<TodoType> {
    const todo = await this.todoService.updateTodo(authId, id, input);
    return this.mapToType(todo);
  }

  @Mutation(() => Boolean, { description: 'Delete a todo by ID' })
  async deleteTodo(
    @CurrentUser('authId') authId: string,
    @Args('id', { type: () => ID }) id: string,
  ): Promise<boolean> {
    return this.todoService.deleteTodo(authId, id);
  }

  private mapToType(entity: TodoEntity): TodoType {
    return {
      id: entity.id,
      title: entity.title,
      description: entity.description ?? undefined,
      isCompleted: entity.isCompleted,
      priority: entity.priority.value,
      dueDate: entity.dueDate ?? undefined,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
