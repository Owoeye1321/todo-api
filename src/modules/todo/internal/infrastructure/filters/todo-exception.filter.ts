import { ExceptionFilter, Catch, HttpStatus } from '@nestjs/common';
import { GraphQLError } from 'graphql';
import { TodoError } from '../../domain/errors/todo.error';
import { TodoNotFoundError } from '../../domain/errors/todo-not-found.error';
import { InvalidPriorityError } from '../../domain/errors/invalid-priority.error';

@Catch(TodoError)
export class TodoExceptionFilter implements ExceptionFilter {
  private readonly statusCodeMap: Map<string, HttpStatus> = new Map([
    [TodoNotFoundError.name, HttpStatus.NOT_FOUND],
    [InvalidPriorityError.name, HttpStatus.BAD_REQUEST],
  ]);

  catch(exception: TodoError): void {
    const statusCode =
      this.statusCodeMap.get(exception.name) || HttpStatus.INTERNAL_SERVER_ERROR;

    throw new GraphQLError(exception.message, {
      extensions: {
        code: exception.name,
        statusCode,
      },
    });
  }
}
