# EdTech API Documentation

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Project Structure](#project-structure)
3. [Core Layer](#core-layer)
4. [Module Structure](#module-structure)
5. [Creating a New Module](#creating-a-new-module)
6. [Naming Conventions](#naming-conventions)
7. [Environment Configuration](#environment-configuration)
8. [Database & Migrations](#database--migrations)
9. [Testing](#testing)

---

## Architecture Overview

This project follows **Clean Architecture** combined with a **Modular Monolith** pattern. Each module is self-contained and communicates with other modules through well-defined public interfaces.

### Key Principles

- **Dependency Rule**: Dependencies point inward. Domain layer has no external dependencies.
- **Separation of Concerns**: Each layer has a specific responsibility.
- **Dependency Injection**: All dependencies are injected via NestJS DI container.
- **Port/Adapter Pattern**: Interfaces (ports) define contracts; implementations (adapters) fulfill them.

### Layer Hierarchy (Inside-Out)

```text
Domain → Application → Infrastructure
```

| Layer          | Responsibility                                      | Dependencies        |
|----------------|-----------------------------------------------------|---------------------|
| Domain         | Business entities, value objects, domain errors     | None                |
| Application    | Use cases, services, DTOs, port interfaces          | Domain              |
| Infrastructure | Controllers, repositories, external services        | Application, Domain |

---

## Project Structure

```text
src/
├── core/                          # Shared infrastructure & utilities
│   ├── database/
│   │   └── prisma/
│   │       ├── schema.prisma      # Main Prisma configuration
│   │       ├── models/            # Prisma model definitions (multi-file schema)
│   │       │   └── auth.prisma
│   │       ├── prisma.module.ts
│   │       └── prisma.service.ts
│   └── global/
│       └── shared/
│           └── redis/
│               ├── redis.module.ts
│               └── redis.service.ts
│
├── modules/                       # Feature modules
│   ├── auth/
│   │   ├── auth.module.ts         # Module definition
│   │   ├── internal/              # Private module implementation
│   │   │   ├── domain/
│   │   │   ├── application/
│   │   │   └── infrastructure/
│   │   └── public/                # Public API for other modules
│   │       ├── index.ts
│   │       ├── auth.interface.ts
│   │       └── auth.types.ts
│   └── content/
│       └── content.module.ts
│
├── app.module.ts                  # Root application module
└── main.ts                        # Application entry point

test/
├── unit/
│   └── auth/
│       ├── domain/
│       ├── application/
│       └── infrastructure/
└── e2e/
```

---

## Core Layer

The `src/core/` directory contains shared infrastructure used across all modules.

### Database (`src/core/database/prisma/`)

| File/Folder        | Purpose                                              |
|--------------------|------------------------------------------------------|
| `schema.prisma`    | Main Prisma config (generator, datasource)           |
| `models/`          | Individual model files using prismaSchemaFolder      |
| `prisma.module.ts` | Global module exporting PrismaService                |
| `prisma.service.ts`| Prisma client wrapper with lifecycle hooks           |

**Adding a new Prisma model:**

1. Create a new file in `src/core/database/prisma/models/` (e.g., `user.prisma`)
2. Define your model:
   ```prisma
   model User {
     id        String   @id @default(uuid())
     email     String   @unique
     createdAt DateTime @default(now())
     updatedAt DateTime @updatedAt

     @@map("users")
   }
   ```
3. Run `npm run prisma:migrate` to create migration

### Redis (`src/core/global/shared/redis/`)

| File               | Purpose                                              |
|--------------------|------------------------------------------------------|
| `redis.module.ts`  | Global module with Redis client factory              |
| `redis.service.ts` | Redis operations wrapper (get, set, delete, exists)  |

---

## Module Structure

Each feature module follows this structure:

```text
modules/
└── {module-name}/
    ├── {module-name}.module.ts    # NestJS module definition
    ├── internal/                   # Private implementation (not exported)
    │   ├── domain/
    │   │   ├── entities/           # Domain entities
    │   │   ├── value-objects/      # Value objects
    │   │   └── errors/             # Domain-specific errors
    │   ├── application/
    │   │   ├── services/           # Application services
    │   │   ├── ports/              # Interface definitions
    │   │   └── dto/                # Data transfer objects
    │   └── infrastructure/
    │       ├── controllers/        # HTTP controllers
    │       ├── repositories/       # Database implementations
    │       ├── gateways/           # External service implementations
    │       ├── cache/              # Cache implementations
    │       ├── encryption/         # Encryption implementations
    │       ├── filters/            # Exception filters
    │       └── decorators/         # Custom decorators/validators
    └── public/                     # Public API for other modules
        ├── index.ts                # Barrel export
        ├── {module}.interface.ts   # Service interface
        └── {module}.types.ts       # Shared types
```

### Layer Details

#### Domain Layer (`internal/domain/`)

Contains pure business logic with no external dependencies.

| Folder          | Contents                                             |
|-----------------|------------------------------------------------------|
| `entities/`     | Domain entities with business methods                |
| `value-objects/`| Immutable objects representing domain concepts       |
| `errors/`       | Domain-specific error classes                        |

**Entity Example:**
```typescript
// internal/domain/entities/auth.entity.ts
export class AuthEntity {
  constructor(
    public readonly id: string,
    public readonly phoneNumber: PhoneNumber,
    public readonly isPhoneNumberVerified: boolean,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}

  static create(params: { ... }): AuthEntity { ... }

  markAsVerified(): AuthEntity { ... }
}
```

**Value Object Example:**
```typescript
// internal/domain/value-objects/phone-number.vo.ts
export class PhoneNumber {
  private constructor(
    public readonly value: string,
    public readonly countryCode: string,
    public readonly nationalNumber: string,
  ) {}

  static create(phoneNumber: string, countryCode: string): PhoneNumber { ... }
}
```

**Error Example:**
```typescript
// internal/domain/errors/invalid-otp.error.ts
import { AuthError } from './auth.error';

export class InvalidOtpError extends AuthError {
  constructor() {
    super('Invalid or expired OTP');
    this.name = 'InvalidOtpError';
  }
}
```

#### Application Layer (`internal/application/`)

Contains application services, DTOs, and port interfaces.

| Folder      | Contents                                                 |
|-------------|----------------------------------------------------------|
| `services/` | Application services orchestrating business logic        |
| `ports/`    | Interface definitions for external dependencies          |
| `dto/`      | Data transfer objects for input/output                   |

**Port Interface Example:**
```typescript
// internal/application/ports/auth.repository.port.ts
import { AuthEntity } from '../../domain/entities/auth.entity';

export interface IAuthRepository {
  findByPhoneNumber(phoneNumber: string): Promise<AuthEntity | null>;
  findById(id: string): Promise<AuthEntity | null>;
  create(auth: AuthEntity): Promise<AuthEntity>;
}
```

**Service Example:**
```typescript
// internal/application/services/auth.service.ts
@Injectable()
export class AuthService {
  constructor(
    @Inject('IAuthRepository')
    private readonly authRepository: IAuthRepository,
    @Inject('ISmsGateway')
    private readonly smsGateway: ISmsGateway,
  ) {}

  async register(dto: RegisterDto): Promise<RegisterResponseDto> { ... }
}
```

**DTO Example:**
```typescript
// internal/application/dto/register.dto.ts
export class RegisterDto {
  @IsNotEmpty()
  @IsString()
  @Validate(PhoneNumberValidator)
  phoneNumber: string;

  @IsNotEmpty()
  @IsString()
  countryCode: string;
}
```

#### Infrastructure Layer (`internal/infrastructure/`)

Contains implementations of ports and framework-specific code.

| Folder         | Contents                                              |
|----------------|-------------------------------------------------------|
| `controllers/` | HTTP request handlers                                 |
| `repositories/`| Database access implementations                       |
| `gateways/`    | External service integrations (SMS, email, etc.)      |
| `cache/`       | Caching implementations                               |
| `encryption/`  | Encryption/decryption implementations                 |
| `filters/`     | Exception filters for error handling                  |
| `decorators/`  | Custom validators and decorators                      |

**Repository Example:**
```typescript
// internal/infrastructure/repositories/prisma-auth.repository.ts
@Injectable()
export class PrismaAuthRepository implements IAuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByPhoneNumber(phoneNumber: string): Promise<AuthEntity | null> {
    const auth = await this.prisma.auth.findUnique({
      where: { phoneNumber },
    });
    return auth ? this.mapToDomain(auth) : null;
  }
}
```

**Gateway Example:**
```typescript
// internal/infrastructure/gateways/mock-sms.gateway.ts
@Injectable()
export class MockSmsGateway implements ISmsGateway {
  static readonly MOCK_OTP = '123456';

  async sendOtp(params: SendOtpParams): Promise<boolean> {
    console.log(`[MockSmsGateway] OTP sent to ${params.phoneNumber}: ${params.otp}`);
    return true;
  }
}
```

#### Public Layer (`public/`)

Exposes types and interfaces for other modules to consume.

| File                    | Contents                                       |
|-------------------------|------------------------------------------------|
| `index.ts`              | Barrel export for all public APIs              |
| `{module}.interface.ts` | Service interface contract                     |
| `{module}.types.ts`     | Shared type definitions                        |

**Interface Example:**
```typescript
// public/auth.interface.ts
export interface IAuthService {
  register(dto: RegisterInput): Promise<RegisterOutput>;
  verifyOtp(dto: VerifyOtpInput): Promise<TokenOutput>;
  login(dto: LoginInput): Promise<LoginOutput>;
  refreshTokens(dto: RefreshTokenInput): Promise<TokenOutput>;
}
```

---

## Creating a New Module

### Step 1: Create Module Structure

```bash
mkdir -p src/modules/{module-name}/internal/{domain,application,infrastructure}
mkdir -p src/modules/{module-name}/internal/domain/{entities,value-objects,errors}
mkdir -p src/modules/{module-name}/internal/application/{services,ports,dto}
mkdir -p src/modules/{module-name}/internal/infrastructure/{controllers,repositories}
mkdir -p src/modules/{module-name}/public
```

### Step 2: Create Domain Layer

1. **Create base error class:**
   ```typescript
   // internal/domain/errors/{module}.error.ts
   export class {Module}Error extends Error {
     constructor(message: string) {
       super(message);
       this.name = '{Module}Error';
     }
   }
   ```

2. **Create entities and value objects as needed**

3. **Create errors/index.ts to export all errors**

### Step 3: Create Application Layer

1. **Define port interfaces:**
   ```typescript
   // internal/application/ports/{entity}.repository.port.ts
   export interface I{Entity}Repository {
     findById(id: string): Promise<{Entity}Entity | null>;
     create(entity: {Entity}Entity): Promise<{Entity}Entity>;
   }
   ```

2. **Create DTOs with validation:**
   ```typescript
   // internal/application/dto/create-{entity}.dto.ts
   export class Create{Entity}Dto {
     @IsNotEmpty()
     @IsString()
     name: string;
   }
   ```

3. **Create application service:**
   ```typescript
   // internal/application/services/{module}.service.ts
   @Injectable()
   export class {Module}Service {
     constructor(
       @Inject('I{Entity}Repository')
       private readonly repository: I{Entity}Repository,
     ) {}
   }
   ```

### Step 4: Create Infrastructure Layer

1. **Implement repository:**
   ```typescript
   // internal/infrastructure/repositories/prisma-{entity}.repository.ts
   @Injectable()
   export class Prisma{Entity}Repository implements I{Entity}Repository {
     constructor(private readonly prisma: PrismaService) {}
   }
   ```

2. **Create controller:**
   ```typescript
   // internal/infrastructure/controllers/{module}.controller.ts
   @Controller('{module}')
   export class {Module}Controller {
     constructor(private readonly service: {Module}Service) {}
   }
   ```

3. **Create exception filter if needed**

### Step 5: Create Public API

```typescript
// public/{module}.types.ts
export interface Create{Entity}Input { ... }
export interface {Entity}Output { ... }

// public/{module}.interface.ts
export interface I{Module}Service {
  create(dto: Create{Entity}Input): Promise<{Entity}Output>;
}

// public/index.ts
export * from './{module}.interface';
export * from './{module}.types';
```

### Step 6: Create Module Definition

```typescript
// {module}.module.ts
@Module({
  controllers: [{Module}Controller],
  providers: [
    {Module}Service,
    {
      provide: 'I{Entity}Repository',
      useClass: Prisma{Entity}Repository,
    },
  ],
})
export class {Module}Module {}
```

### Step 7: Register in App Module

```typescript
// app.module.ts
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    RedisModule,
    AuthModule,
    {Module}Module,  // Add new module
  ],
})
export class AppModule {}
```

### Step 8: Create Tests

```bash
mkdir -p test/unit/{module-name}/{domain,application,infrastructure}
```

---

## Naming Conventions

### Files

| Type             | Pattern                              | Example                          |
|------------------|--------------------------------------|----------------------------------|
| Entity           | `{name}.entity.ts`                   | `auth.entity.ts`                 |
| Value Object     | `{name}.vo.ts`                       | `phone-number.vo.ts`             |
| Error            | `{name}.error.ts`                    | `invalid-otp.error.ts`           |
| Port Interface   | `{name}.port.ts`                     | `auth.repository.port.ts`        |
| DTO              | `{name}.dto.ts`                      | `register.dto.ts`                |
| Service          | `{name}.service.ts`                  | `auth.service.ts`                |
| Controller       | `{name}.controller.ts`               | `auth.controller.ts`             |
| Repository       | `prisma-{name}.repository.ts`        | `prisma-auth.repository.ts`      |
| Gateway          | `{provider}-{type}.gateway.ts`       | `termii-sms.gateway.ts`          |
| Adapter          | `{provider}-{type}.adapter.ts`       | `aes-encryption.adapter.ts`      |
| Cache Adapter    | `redis-{name}-cache.adapter.ts`      | `redis-otp-cache.adapter.ts`     |
| Filter           | `{name}-exception.filter.ts`         | `auth-exception.filter.ts`       |
| Validator        | `{name}.validator.ts`                | `phone-number.validator.ts`      |
| Test             | `{name}.spec.ts`                     | `auth.service.spec.ts`           |
| Module           | `{name}.module.ts`                   | `auth.module.ts`                 |
| Public Interface | `{module}.interface.ts`              | `auth.interface.ts`              |
| Public Types     | `{module}.types.ts`                  | `auth.types.ts`                  |

### Classes & Interfaces

| Type             | Pattern                              | Example                          |
|------------------|--------------------------------------|----------------------------------|
| Entity           | `{Name}Entity`                       | `AuthEntity`                     |
| Value Object     | `{Name}`                             | `PhoneNumber`                    |
| Error            | `{Name}Error`                        | `InvalidOtpError`                |
| Port Interface   | `I{Name}`                            | `IAuthRepository`                |
| DTO              | `{Name}Dto`                          | `RegisterDto`                    |
| Service          | `{Name}Service`                      | `AuthService`                    |
| Controller       | `{Name}Controller`                   | `AuthController`                 |
| Repository       | `Prisma{Name}Repository`             | `PrismaAuthRepository`           |
| Gateway          | `{Provider}{Type}Gateway`            | `TermiiSmsGateway`               |
| Adapter          | `{Provider}{Type}Adapter`            | `AesEncryptionAdapter`           |
| Filter           | `{Name}ExceptionFilter`              | `AuthExceptionFilter`            |
| Validator        | `{Name}Validator`                    | `PhoneNumberValidator`           |
| Module           | `{Name}Module`                       | `AuthModule`                     |

### Dependency Injection Tokens

Use the interface name directly as the token:

```typescript
// Provider registration
{
  provide: 'IAuthRepository',
  useClass: PrismaAuthRepository,
}

// Injection
@Inject('IAuthRepository')
private readonly authRepository: IAuthRepository
```

---

## Environment Configuration

### Required Variables

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/edtech

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Encryption
AES_SECRET_KEY=<64-character-hex-string>

# Token Expiry (optional, defaults shown)
ACCESS_TOKEN_EXPIRY_DAYS=90
REFRESH_TOKEN_EXPIRY_DAYS=180

# SMS Gateway (for production)
TERMII_API_KEY=your-api-key
TERMII_SENDER_ID=your-sender-id
TERMII_BASE_URL=https://api.ng.termii.com/api
```

### Generating AES Key

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Database & Migrations

### Prisma Commands

| Command                    | Description                              |
|----------------------------|------------------------------------------|
| `npm run prisma:generate`  | Generate Prisma Client                   |
| `npm run prisma:migrate`   | Create and apply migration (dev)         |
| `npm run prisma:migrate:prod` | Apply migrations (production)         |
| `npm run prisma:push`      | Push schema changes without migration    |
| `npm run prisma:studio`    | Open Prisma Studio GUI                   |
| `npm run prisma:reset`     | Reset database and apply migrations      |

### Multi-File Schema

This project uses Prisma's `prismaSchemaFolder` preview feature. Models are split into separate files:

```text
src/core/database/prisma/
├── schema.prisma          # Generator & datasource config
└── models/
    ├── auth.prisma        # Auth model
    └── user.prisma        # User model (example)
```

---

## Testing

### Structure

```text
test/
├── unit/
│   └── {module}/
│       ├── domain/
│       │   ├── {entity}.entity.spec.ts
│       │   └── {value-object}.vo.spec.ts
│       ├── application/
│       │   └── {service}.service.spec.ts
│       └── infrastructure/
│           └── {adapter}.adapter.spec.ts
└── e2e/
    └── {module}.e2e-spec.ts
```

### Commands

| Command              | Description                              |
|----------------------|------------------------------------------|
| `npm run test`       | Run unit tests                           |
| `npm run test:watch` | Run tests in watch mode                  |
| `npm run test:cov`   | Run tests with coverage                  |
| `npm run test:e2e`   | Run end-to-end tests                     |

### Path Aliases in Tests

Tests use the same path aliases as source code:

```typescript
import { AuthEntity } from '@modules/auth/internal/domain/entities/auth.entity';
import { PhoneNumber } from '@modules/auth/internal/domain/value-objects/phone-number.vo';
```

---

## Import Path Aliases

| Alias        | Path                           | Usage                           |
|--------------|--------------------------------|---------------------------------|
| `@/*`        | `src/*`                        | Any source file                 |
| `@core/*`    | `src/core/*`                   | Core utilities                  |
| `@modules/*` | `src/modules/*`                | Feature modules                 |
| `@database/*`| `src/core/database/*`          | Database services               |
| `@shared/*`  | `src/core/global/shared/*`     | Shared services (Redis, etc.)  |

**Example:**
```typescript
import { PrismaService } from '@database/prisma/prisma.service';
import { RedisService } from '@shared/redis/redis.service';
import { AuthModule } from '@modules/auth/auth.module';
```
