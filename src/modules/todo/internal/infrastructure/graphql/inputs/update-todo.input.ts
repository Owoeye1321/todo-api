import { InputType, Field } from '@nestjs/graphql';
import { IsOptional, IsString, IsBoolean, IsIn } from 'class-validator';

@InputType({ description: 'Input for updating an existing todo' })
export default class UpdateTodoInput {
  @Field(() => String, { nullable: true, description: 'Title of the todo' })
  @IsOptional()
  @IsString()
  title?: string;

  @Field(() => String, { nullable: true, description: 'Description of the todo' })
  @IsOptional()
  @IsString()
  description?: string;

  @Field(() => Boolean, { nullable: true, description: 'Completion status of the todo' })
  @IsOptional()
  @IsBoolean()
  isCompleted?: boolean;

  @Field(() => String, { nullable: true, description: 'Priority level: low, medium, or high' })
  @IsOptional()
  @IsString()
  @IsIn(['low', 'medium', 'high'])
  priority?: string;

  @Field(() => Date, { nullable: true, description: 'Due date for the todo' })
  @IsOptional()
  dueDate?: Date;
}
