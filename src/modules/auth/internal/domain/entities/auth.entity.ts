import { PhoneNumber } from '../value-objects/phone-number.vo';

export class AuthEntity {
  constructor(
    public readonly id: string,
    public readonly phoneNumber: PhoneNumber,
    public readonly isPhoneNumberVerified: boolean,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}

  static create(params: {
    id: string;
    phoneNumber: PhoneNumber;
    isPhoneNumberVerified?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
  }): AuthEntity {
    return new AuthEntity(
      params.id,
      params.phoneNumber,
      params.isPhoneNumberVerified ?? false,
      params.createdAt ?? new Date(),
      params.updatedAt ?? new Date(),
    );
  }

  markAsVerified(): AuthEntity {
    return new AuthEntity(
      this.id,
      this.phoneNumber,
      true,
      this.createdAt,
      new Date(),
    );
  }
}
