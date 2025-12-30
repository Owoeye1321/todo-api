import { Injectable, Inject, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';
import { randomInt } from 'node:crypto';
import type { IAuthRepository } from '../ports/auth.repository.port';
import type { ISmsGateway } from '../ports/sms.gateway.port';
import type { IOtpCache, OtpData } from '../ports/otp-cache.port';
import { TokenService } from './token.service';
import { PhoneNumber } from '../../domain/value-objects/phone-number.vo';
import { AuthEntity } from '../../domain/entities/auth.entity';
import { PhoneNumberAlreadyExistsError } from '../../domain/errors/phone-number-already-exists.error';
import { InvalidOtpError } from '../../domain/errors/invalid-otp.error';
import { OtpExpiredError } from '../../domain/errors/otp-expired.error';
import { AuthNotFoundError } from '../../domain/errors/auth-not-found.error';
import { RegisterInput, LoginInput, VerifyOtpInput, RefreshTokenInput } from '../../infrastructure/graphql/inputs';
import { RegisterResponse, LoginResponse, TokenResponse } from '../../infrastructure/graphql/types';

@Injectable()
export class AuthService {
  private readonly OTP_EXPIRY_MINUTES = 10;
  private readonly logger = new Logger(AuthService.name)

  constructor(
    @Inject('IAuthRepository')
    private readonly authRepository: IAuthRepository,
    @Inject('ISmsGateway')
    private readonly smsGateway: ISmsGateway,
    @Inject('IOtpCache')
    private readonly otpCache: IOtpCache,
    private readonly tokenService: TokenService,
    private readonly configService: ConfigService,
  ) { }

  async register(dto: RegisterInput): Promise<RegisterResponse> {
    const phoneNumber = PhoneNumber.create(dto.phoneNumber, dto.countryCode);

    const existingAuth = await this.authRepository.findByPhoneNumber(
      phoneNumber.value,
    );

    if (existingAuth?.isPhoneNumberVerified) {
      throw new PhoneNumberAlreadyExistsError(phoneNumber.value);
    }

    const otp = this.generateOtp();
    const verificationToken = uuidv4();

    const otpData: OtpData = {
      otp,
      phoneNumber: phoneNumber.value,
      countryCode: phoneNumber.countryCode,
      expiresAt: new Date(Date.now() + this.OTP_EXPIRY_MINUTES * 60 * 1000),
    };

    await this.otpCache.store(verificationToken, otpData);

    await this.smsGateway.sendOtp({
      phoneNumber: phoneNumber.value,
      otp,
    });

    return {
      verificationToken,
      message: 'OTP sent successfully. Please verify your phone number.',
    };
  }

  async verifyOtp(dto: VerifyOtpInput): Promise<TokenResponse> {
    const otpData = await this.otpCache.retrieve(dto.verificationToken);

    if (!otpData) {
      throw new InvalidOtpError();
    }

    if (new Date() > otpData.expiresAt) {
      await this.otpCache.delete(dto.verificationToken);
      throw new OtpExpiredError();
    }

    if (otpData.otp !== dto.otp) {
      throw new InvalidOtpError();
    }

    await this.otpCache.delete(dto.verificationToken);

    const phoneNumber = PhoneNumber.create(
      otpData.phoneNumber,
      otpData.countryCode,
    );

    let authData: AuthEntity | null;

    // Note: All users in the database are verified. Users are only persisted
    // after successful OTP verification, so authData will always have
    // isPhoneNumberVerified: true if it exists.
    authData = await this.authRepository.findByPhoneNumber(
      phoneNumber.value,
    );

    if (!authData) {
      const authEntity = AuthEntity.create({
        id: uuidv4(),
        phoneNumber,
        isPhoneNumberVerified: true,
      });
      authData = await this.authRepository.create(authEntity);

    }

    const tokens = this.tokenService.generateTokenPair(
      authData.id,
      authData.phoneNumber.value,
      authData.isPhoneNumberVerified,
    );

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async login(dto: LoginInput): Promise<LoginResponse> {
    const phoneNumber = PhoneNumber.create(dto.phoneNumber, dto.countryCode);

    const existingAuth = await this.authRepository.findByPhoneNumber(
      phoneNumber.value,
    );
    if (!existingAuth) {
      throw new AuthNotFoundError();
    }

    const otp = this.generateOtp();
    const verificationToken = uuidv4();

    const otpData: OtpData = {
      otp,
      phoneNumber: phoneNumber.value,
      countryCode: phoneNumber.countryCode,
      expiresAt: new Date(Date.now() + this.OTP_EXPIRY_MINUTES * 60 * 1000),
    };

    await this.otpCache.store(verificationToken, otpData);

    await this.smsGateway.sendOtp({
      phoneNumber: phoneNumber.value,
      otp,
    });

    return {
      verificationToken,
      message: 'OTP sent successfully. Please verify your phone number.',
      requiresVerification: true,
    };
  }

  async refreshTokens(dto: RefreshTokenInput): Promise<TokenResponse> {
    const payload = this.tokenService.validateToken(dto.refreshToken);

    const auth = await this.authRepository.findById(payload.authId);

    if (!auth) {
      throw new AuthNotFoundError();
    }

    const tokens = this.tokenService.generateTokenPair(
      auth.id,
      auth.phoneNumber.value,
      auth.isPhoneNumberVerified,
    );

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  private generateOtp(): string {
    return this.configService.getOrThrow<string>('MOCK_OTP');

  }
}
