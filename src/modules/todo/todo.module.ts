import { Module } from '@nestjs/common';
import TodoResolver from './internal/infrastructure/graphql/resolvers/todo.resolver';
import { TodoService } from './internal/application/services/todo.service';
import { PrismaTodoRepository } from './internal/infrastructure/repositories/prisma-todo.repository';
import { AuthModule } from '@modules/auth/auth.module';

@Module({
  imports: [AuthModule],
  providers: [
    TodoResolver,
    TodoService,
    {
      provide: 'ITodoRepository',
      useClass: PrismaTodoRepository,
    },
  ],
})
export class TodoModule {}
