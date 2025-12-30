import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { TokenService } from '@modules/auth/internal/application/services/token.service';
import { IEncryptionService } from '@modules/auth/internal/application/ports/encryption.port';
import { InvalidTokenError } from '@modules/auth/internal/domain/errors/invalid-token.error';
import { TokenExpiredError } from '@modules/auth/internal/domain/errors/token-expired.error';

describe('TokenService', () => {
  let tokenService: TokenService;
  let encryptionService: jest.Mocked<IEncryptionService>;

  beforeEach(async () => {
    const mockEncryptionService: jest.Mocked<IEncryptionService> = {
      encrypt: jest.fn(),
      decrypt: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TokenService,
        {
          provide: 'IEncryptionService',
          useValue: mockEncryptionService,
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, defaultValue: number) => defaultValue),
          },
        },
      ],
    }).compile();

    tokenService = module.get<TokenService>(TokenService);
    encryptionService = module.get('IEncryptionService');
  });

  describe('generateTokenPair', () => {
    it('should generate access and refresh tokens', () => {
      encryptionService.encrypt.mockReturnValue('encrypted-token');

      const result = tokenService.generateTokenPair(
        'auth-id-123',
        '+2348012345678',
        true,
      );

      expect(result.accessToken).toBe('encrypted-token');
      expect(result.refreshToken).toBe('encrypted-token');
      expect(encryptionService.encrypt).toHaveBeenCalledTimes(2);
    });

    it('should include correct payload in tokens', () => {
      let capturedPayload: string | null = null;
      encryptionService.encrypt.mockImplementation((plaintext: string) => {
        capturedPayload = plaintext;
        return 'encrypted-token';
      });

      tokenService.generateTokenPair('auth-id-123', '+2348012345678', true);

      const payload = JSON.parse(capturedPayload!);
      expect(payload.authId).toBe('auth-id-123');
      expect(payload.phoneNumber).toBe('+2348012345678');
      expect(payload.isPhoneNumberVerified).toBe(true);
      expect(payload.expirationDate).toBeDefined();
    });
  });

  describe('validateToken', () => {
    it('should validate and return token payload', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 30);

      const payload = {
        authId: 'auth-id-123',
        phoneNumber: '+2348012345678',
        isPhoneNumberVerified: true,
        expirationDate: futureDate.toISOString(),
      };

      encryptionService.decrypt.mockReturnValue(JSON.stringify(payload));

      const result = tokenService.validateToken('encrypted-token');

      expect(result.authId).toBe('auth-id-123');
      expect(result.phoneNumber).toBe('+2348012345678');
      expect(result.isPhoneNumberVerified).toBe(true);
    });

    it('should throw TokenExpiredError for expired token', () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);

      const payload = {
        authId: 'auth-id-123',
        phoneNumber: '+2348012345678',
        isPhoneNumberVerified: true,
        expirationDate: pastDate.toISOString(),
      };

      encryptionService.decrypt.mockReturnValue(JSON.stringify(payload));

      expect(() => tokenService.validateToken('encrypted-token')).toThrow(
        TokenExpiredError,
      );
    });

    it('should throw InvalidTokenError for invalid token', () => {
      encryptionService.decrypt.mockImplementation(() => {
        throw new Error('Decryption failed');
      });

      expect(() => tokenService.validateToken('invalid-token')).toThrow(
        InvalidTokenError,
      );
    });
  });
});
