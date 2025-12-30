import { Injectable } from '@nestjs/common';
import { PrismaService } from '@database/prisma/prisma.service';
import { IAuthRepository } from '../../application/ports/auth.repository.port';
import { AuthEntity } from '../../domain/entities/auth.entity';
import { PhoneNumber } from '../../domain/value-objects/phone-number.vo';

@Injectable()
export class PrismaAuthRepository implements IAuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByPhoneNumber(phoneNumber: string): Promise<AuthEntity | null> {
    const auth = await this.prisma.auth.findUnique({
      where: { phoneNumber },
    });

    if (!auth) {
      return null;
    }

    return this.mapToDomain(auth);
  }

  async findById(id: string): Promise<AuthEntity | null> {
    const auth = await this.prisma.auth.findUnique({
      where: { id },
    });

    if (!auth) {
      return null;
    }

    return this.mapToDomain(auth);
  }

  async create(authEntity: AuthEntity): Promise<AuthEntity> {
    const auth = await this.prisma.auth.create({
      data: {
        id: authEntity.id,
        phoneNumber: authEntity.phoneNumber.value,
        countryCode: authEntity.phoneNumber.countryCode,
        isPhoneNumberVerified: authEntity.isPhoneNumberVerified,
      },
    });

    return this.mapToDomain(auth);
  }

  private mapToDomain(auth: {
    id: string;
    phoneNumber: string;
    countryCode: string;
    isPhoneNumberVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
  }): AuthEntity {
    const phoneNumber = PhoneNumber.create(auth.phoneNumber, auth.countryCode);

    return AuthEntity.create({
      id: auth.id,
      phoneNumber,
      isPhoneNumberVerified: auth.isPhoneNumberVerified,
      createdAt: auth.createdAt,
      updatedAt: auth.updatedAt,
    });
  }
}
