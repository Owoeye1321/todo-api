import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'node:path';
import { PrismaModule } from '@database/prisma/prisma.module';
import { RedisModule } from '@/core/database/redis/redis.module';
import { AuthModule } from '@modules/auth/auth.module';
import { ContentModule } from '@modules/content/content.module';
import { TodoModule } from '@modules/todo/todo.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      playground: true,
    }),
    PrismaModule,
    RedisModule,
    AuthModule,
    ContentModule,
    TodoModule,
  ],
})
export class AppModule {}
