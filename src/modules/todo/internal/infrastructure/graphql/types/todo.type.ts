import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType({ description: 'Todo item' })
export default class TodoType {
  @Field(() => ID, { description: 'Unique identifier of the todo' })
  id: string;

  @Field(() => String, { description: 'Title of the todo' })
  title: string;

  @Field(() => String, { nullable: true, description: 'Description of the todo' })
  description?: string;

  @Field(() => Boolean, { description: 'Completion status of the todo' })
  isCompleted: boolean;

  @Field(() => String, { description: 'Priority level: low, medium, or high' })
  priority: string;

  @Field(() => Date, { nullable: true, description: 'Due date for the todo' })
  dueDate?: Date;

  @Field(() => Date, { description: 'Creation timestamp' })
  createdAt: Date;

  @Field(() => Date, { description: 'Last update timestamp' })
  updatedAt: Date;
}
