import { Injectable } from '@nestjs/common';
import { PrismaService } from '@database/prisma/prisma.service';
import { ITodoRepository } from '../../application/ports/todo.repository.port';
import { TodoEntity } from '../../domain/entities/todo.entity';
import { Priority, PriorityLevel } from '../../domain/value-objects/priority.vo';

@Injectable()
export class PrismaTodoRepository implements ITodoRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<TodoEntity | null> {
    const todo = await this.prisma.todo.findUnique({
      where: { id },
    });

    if (!todo) {
      return null;
    }

    return this.mapToDomain(todo);
  }

  async findAllByAuthId(authId: string): Promise<TodoEntity[]> {
    const todos = await this.prisma.todo.findMany({
      where: { authId },
      orderBy: { createdAt: 'desc' },
    });

    return todos.map((todo) => this.mapToDomain(todo));
  }

  async create(todoEntity: TodoEntity): Promise<TodoEntity> {
    const todo = await this.prisma.todo.create({
      data: {
        id: todoEntity.id,
        authId: todoEntity.authId,
        title: todoEntity.title,
        description: todoEntity.description,
        isCompleted: todoEntity.isCompleted,
        priority: todoEntity.priority.value,
        dueDate: todoEntity.dueDate,
      },
    });

    return this.mapToDomain(todo);
  }

  async update(todoEntity: TodoEntity): Promise<TodoEntity> {
    const todo = await this.prisma.todo.update({
      where: { id: todoEntity.id },
      data: {
        title: todoEntity.title,
        description: todoEntity.description,
        isCompleted: todoEntity.isCompleted,
        priority: todoEntity.priority.value,
        dueDate: todoEntity.dueDate,
      },
    });

    return this.mapToDomain(todo);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.todo.delete({
      where: { id },
    });
  }

  private mapToDomain(todo: {
    id: string;
    authId: string;
    title: string;
    description: string | null;
    isCompleted: boolean;
    priority: string;
    dueDate: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }): TodoEntity {
    const priority = Priority.create(todo.priority as PriorityLevel);

    return TodoEntity.create({
      id: todo.id,
      authId: todo.authId,
      title: todo.title,
      description: todo.description,
      isCompleted: todo.isCompleted,
      priority,
      dueDate: todo.dueDate,
      createdAt: todo.createdAt,
      updatedAt: todo.updatedAt,
    });
  }
}
