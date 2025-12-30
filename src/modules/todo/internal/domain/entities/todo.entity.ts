import { Priority } from '../value-objects/priority.vo';

export class TodoEntity {
  constructor(
    public readonly id: string,
    public readonly authId: string,
    public readonly title: string,
    public readonly description: string | null,
    public readonly isCompleted: boolean,
    public readonly priority: Priority,
    public readonly dueDate: Date | null,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}

  static create(params: {
    id: string;
    authId: string;
    title: string;
    description?: string | null;
    isCompleted?: boolean;
    priority: Priority;
    dueDate?: Date | null;
    createdAt?: Date;
    updatedAt?: Date;
  }): TodoEntity {
    return new TodoEntity(
      params.id,
      params.authId,
      params.title,
      params.description ?? null,
      params.isCompleted ?? false,
      params.priority,
      params.dueDate ?? null,
      params.createdAt ?? new Date(),
      params.updatedAt ?? new Date(),
    );
  }

  update(params: {
    title?: string;
    description?: string | null;
    isCompleted?: boolean;
    priority?: Priority;
    dueDate?: Date | null;
  }): TodoEntity {
    return new TodoEntity(
      this.id,
      this.authId,
      params.title ?? this.title,
      params.description !== undefined ? params.description : this.description,
      params.isCompleted ?? this.isCompleted,
      params.priority ?? this.priority,
      params.dueDate !== undefined ? params.dueDate : this.dueDate,
      this.createdAt,
      new Date(),
    );
  }

  markAsCompleted(): TodoEntity {
    return this.update({ isCompleted: true });
  }

  markAsIncomplete(): TodoEntity {
    return this.update({ isCompleted: false });
  }
}
