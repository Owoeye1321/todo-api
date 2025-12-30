import { Injectable, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TokenPayload, TokenPair } from '../../domain/value-objects/auth-token.vo';
import { InvalidTokenError } from '../../domain/errors/invalid-token.error';
import { TokenExpiredError } from '../../domain/errors/token-expired.error';
import type { IEncryptionService } from '../ports/encryption.port';

@Injectable()
export class TokenService {
  private readonly accessTokenExpiryDays: number;
  private readonly refreshTokenExpiryDays: number;

  constructor(
    @Inject('IEncryptionService')
    private readonly encryptionService: IEncryptionService,
    private readonly configService: ConfigService,
  ) {
    this.accessTokenExpiryDays = this.configService.get<number>(
      'ACCESS_TOKEN_EXPIRY_DAYS',
      90,
    );
    this.refreshTokenExpiryDays = this.configService.get<number>(
      'REFRESH_TOKEN_EXPIRY_DAYS',
      180,
    );
  }

  generateTokenPair(
    authId: string,
    phoneNumber: string,
    isPhoneNumberVerified: boolean,
  ): TokenPair {
    const accessToken = this.generateToken(
      authId,
      phoneNumber,
      isPhoneNumberVerified,
      this.accessTokenExpiryDays,
    );

    const refreshToken = this.generateToken(
      authId,
      phoneNumber,
      isPhoneNumberVerified,
      this.refreshTokenExpiryDays,
    );

    return { accessToken, refreshToken };
  }

  validateToken(token: string): TokenPayload {
    try {
      const decrypted = this.encryptionService.decrypt(token);
      const payload: TokenPayload = JSON.parse(decrypted);

      payload.expirationDate = new Date(payload.expirationDate);

      if (new Date() > payload.expirationDate) {
        throw new TokenExpiredError();
      }

      return payload;
    } catch (error) {
      if (error instanceof TokenExpiredError) {
        throw error;
      }
      throw new InvalidTokenError();
    }
  }

  private generateToken(
    authId: string,
    phoneNumber: string,
    isPhoneNumberVerified: boolean,
    expiryDays: number,
  ): string {
    const expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + expiryDays);

    const payload: TokenPayload = {
      authId,
      phoneNumber,
      isPhoneNumberVerified,
      expirationDate,
    };

    return this.encryptionService.encrypt(JSON.stringify(payload));
  }
}
