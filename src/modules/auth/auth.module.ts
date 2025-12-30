import { Module } from '@nestjs/common';
import { AuthResolver } from './internal/infrastructure/graphql/resolvers';
import { AuthService } from './internal/application/services/auth.service';
import { TokenService } from './internal/application/services/token.service';
import { PrismaAuthRepository } from './internal/infrastructure/repositories/prisma-auth.repository';
import { RedisOtpCacheAdapter } from './internal/infrastructure/cache/redis-otp-cache.adapter';
import { AesEncryptionAdapter } from './internal/infrastructure/encryption/aes-encryption.adapter';
import { MockSmsGateway } from './internal/infrastructure/gateways/mock-sms.gateway';
import { AuthGuard } from './public/guards/auth.guard';

@Module({
  providers: [
    AuthResolver,
    AuthService,
    TokenService,
    AuthGuard,
    {
      provide: 'IAuthRepository',
      useClass: PrismaAuthRepository,
    },
    {
      provide: 'IOtpCache',
      useClass: RedisOtpCacheAdapter,
    },
    {
      provide: 'IEncryptionService',
      useClass: AesEncryptionAdapter,
    },
    {
      provide: 'ISmsGateway',
      useClass: MockSmsGateway,
    },
  ],
  exports: [TokenService, AuthGuard],
})
export class AuthModule {}
