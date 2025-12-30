import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsString, IsOptional, IsIn } from 'class-validator';

@InputType({ description: 'Input for creating a new todo' })
export default class CreateTodoInput {
  @Field(() => String, { description: 'Title of the todo' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @Field(() => String, { nullable: true, description: 'Description of the todo' })
  @IsOptional()
  @IsString()
  description?: string;

  @Field(() => String, { nullable: true, description: 'Priority level: low, medium, or high' })
  @IsOptional()
  @IsString()
  @IsIn(['low', 'medium', 'high'])
  priority?: string;

  @Field(() => Date, { nullable: true, description: 'Due date for the todo' })
  @IsOptional()
  dueDate?: Date;
}
