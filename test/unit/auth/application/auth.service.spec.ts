import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '@modules/auth/internal/application/services/auth.service';
import { TokenService } from '@modules/auth/internal/application/services/token.service';
import { IAuthRepository } from '@modules/auth/internal/application/ports/auth.repository.port';
import { ISmsGateway } from '@modules/auth/internal/application/ports/sms.gateway.port';
import { IOtpCache } from '@modules/auth/internal/application/ports/otp-cache.port';
import { PhoneNumber } from '@modules/auth/internal/domain/value-objects/phone-number.vo';
import { AuthEntity } from '@modules/auth/internal/domain/entities/auth.entity';
import { PhoneNumberAlreadyExistsError } from '@modules/auth/internal/domain/errors/phone-number-already-exists.error';
import { InvalidOtpError } from '@modules/auth/internal/domain/errors/invalid-otp.error';
import { OtpExpiredError } from '@modules/auth/internal/domain/errors/otp-expired.error';
import { AuthNotFoundError } from '@modules/auth/internal/domain/errors/auth-not-found.error';

describe('AuthService', () => {
  let authService: AuthService;
  let authRepository: jest.Mocked<IAuthRepository>;
  let smsGateway: jest.Mocked<ISmsGateway>;
  let otpCache: jest.Mocked<IOtpCache>;
  let tokenService: jest.Mocked<TokenService>;

  beforeEach(async () => {
    const mockAuthRepository: jest.Mocked<IAuthRepository> = {
      findByPhoneNumber: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
    };

    const mockSmsGateway: jest.Mocked<ISmsGateway> = {
      sendOtp: jest.fn(),
    };

    const mockOtpCache: jest.Mocked<IOtpCache> = {
      store: jest.fn(),
      retrieve: jest.fn(),
      delete: jest.fn(),
    };

    const mockTokenService = {
      generateTokenPair: jest.fn(),
      validateToken: jest.fn(),
    };

    const mockConfigService = {
      get: jest.fn().mockReturnValue('test'),
      getOrThrow: jest.fn().mockReturnValue('123456'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: 'IAuthRepository', useValue: mockAuthRepository },
        { provide: 'ISmsGateway', useValue: mockSmsGateway },
        { provide: 'IOtpCache', useValue: mockOtpCache },
        { provide: TokenService, useValue: mockTokenService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    authRepository = module.get('IAuthRepository');
    smsGateway = module.get('ISmsGateway');
    otpCache = module.get('IOtpCache');
    tokenService = module.get(TokenService);
  });

  describe('register', () => {
    it('should register a new user and send OTP', async () => {
      authRepository.findByPhoneNumber.mockResolvedValue(null);
      smsGateway.sendOtp.mockResolvedValue(true);

      const result = await authService.register({
        phoneNumber: '08012345678',
        countryCode: 'NG',
      });

      expect(result.verificationToken).toBeDefined();
      expect(result.message).toContain('OTP sent');
      expect(otpCache.store).toHaveBeenCalled();
      expect(smsGateway.sendOtp).toHaveBeenCalled();
    });

    it('should throw PhoneNumberAlreadyExistsError if phone is already verified', async () => {
      const existingAuth = AuthEntity.create({
        id: 'existing-id',
        phoneNumber: PhoneNumber.create('08012345678', 'NG'),
        isPhoneNumberVerified: true,
      });

      authRepository.findByPhoneNumber.mockResolvedValue(existingAuth);

      await expect(
        authService.register({
          phoneNumber: '08012345678',
          countryCode: 'NG',
        }),
      ).rejects.toThrow(PhoneNumberAlreadyExistsError);
    });
  });

  describe('verifyOtp', () => {
    it('should verify OTP and return tokens', async () => {
      const futureDate = new Date();
      futureDate.setMinutes(futureDate.getMinutes() + 5);

      otpCache.retrieve.mockResolvedValue({
        otp: '123456',
        phoneNumber: '+2348012345678',
        countryCode: 'NG',
        expiresAt: futureDate,
      });

      const createdAuth = AuthEntity.create({
        id: 'new-auth-id',
        phoneNumber: PhoneNumber.create('08012345678', 'NG'),
        isPhoneNumberVerified: true,
      });

      authRepository.create.mockResolvedValue(createdAuth);
      tokenService.generateTokenPair.mockReturnValue({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      });

      const result = await authService.verifyOtp({
        verificationToken: 'verification-token',
        otp: '123456',
      });

      expect(result.accessToken).toBe('access-token');
      expect(result.refreshToken).toBe('refresh-token');
      expect(otpCache.delete).toHaveBeenCalledWith('verification-token');
    });

    it('should throw InvalidOtpError if OTP data not found', async () => {
      otpCache.retrieve.mockResolvedValue(null);

      await expect(
        authService.verifyOtp({
          verificationToken: 'invalid-token',
          otp: '123456',
        }),
      ).rejects.toThrow(InvalidOtpError);
    });

    it('should throw OtpExpiredError if OTP is expired', async () => {
      const pastDate = new Date();
      pastDate.setMinutes(pastDate.getMinutes() - 5);

      otpCache.retrieve.mockResolvedValue({
        otp: '123456',
        phoneNumber: '+2348012345678',
        countryCode: 'NG',
        expiresAt: pastDate,
      });

      await expect(
        authService.verifyOtp({
          verificationToken: 'verification-token',
          otp: '123456',
        }),
      ).rejects.toThrow(OtpExpiredError);
    });

    it('should throw InvalidOtpError if OTP does not match', async () => {
      const futureDate = new Date();
      futureDate.setMinutes(futureDate.getMinutes() + 5);

      otpCache.retrieve.mockResolvedValue({
        otp: '123456',
        phoneNumber: '+2348012345678',
        countryCode: 'NG',
        expiresAt: futureDate,
      });

      await expect(
        authService.verifyOtp({
          verificationToken: 'verification-token',
          otp: '654321',
        }),
      ).rejects.toThrow(InvalidOtpError);
    });
  });

  describe('login', () => {
    it('should send OTP for existing user and require verification', async () => {
      const existingAuth = AuthEntity.create({
        id: 'auth-id',
        phoneNumber: PhoneNumber.create('08012345678', 'NG'),
        isPhoneNumberVerified: true,
      });

      authRepository.findByPhoneNumber.mockResolvedValue(existingAuth);
      smsGateway.sendOtp.mockResolvedValue(true);

      const result = await authService.login({
        phoneNumber: '08012345678',
        countryCode: 'NG',
      });

      expect(result.verificationToken).toBeDefined();
      expect(result.message).toContain('OTP sent');
      expect(result.requiresVerification).toBe(true);
      expect(otpCache.store).toHaveBeenCalled();
      expect(smsGateway.sendOtp).toHaveBeenCalled();
    });

    it('should throw AuthNotFoundError for unregistered user', async () => {
      authRepository.findByPhoneNumber.mockResolvedValue(null);

      await expect(
        authService.login({
          phoneNumber: '08012345678',
          countryCode: 'NG',
        }),
      ).rejects.toThrow(AuthNotFoundError);
    });
  });

  describe('refreshTokens', () => {
    it('should generate new token pair', async () => {
      const existingAuth = AuthEntity.create({
        id: 'auth-id',
        phoneNumber: PhoneNumber.create('08012345678', 'NG'),
        isPhoneNumberVerified: true,
      });

      tokenService.validateToken.mockReturnValue({
        authId: 'auth-id',
        phoneNumber: '+2348012345678',
        isPhoneNumberVerified: true,
        expirationDate: new Date(),
      });

      authRepository.findById.mockResolvedValue(existingAuth);
      tokenService.generateTokenPair.mockReturnValue({
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
      });

      const result = await authService.refreshTokens({
        refreshToken: 'old-refresh-token',
      });

      expect(result.accessToken).toBe('new-access-token');
      expect(result.refreshToken).toBe('new-refresh-token');
    });
  });
});
