import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { AesEncryptionAdapter } from '@modules/auth/internal/infrastructure/encryption/aes-encryption.adapter';

describe('AesEncryptionAdapter', () => {
  let encryptionService: AesEncryptionAdapter;

  const validHexKey = 'a'.repeat(64);

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AesEncryptionAdapter,
        {
          provide: ConfigService,
          useValue: {
            getOrThrow: jest.fn().mockReturnValue(validHexKey),
          },
        },
      ],
    }).compile();

    encryptionService = module.get<AesEncryptionAdapter>(AesEncryptionAdapter);
  });

  describe('encrypt and decrypt', () => {
    it('should encrypt and decrypt a string successfully', () => {
      const plaintext = 'Hello, World!';

      const encrypted = encryptionService.encrypt(plaintext);
      const decrypted = encryptionService.decrypt(encrypted);

      expect(decrypted).toBe(plaintext);
    });

    it('should encrypt and decrypt JSON data', () => {
      const data = {
        authId: 'auth-123',
        phoneNumber: '+2348012345678',
        isPhoneNumberVerified: true,
        expirationDate: new Date().toISOString(),
      };

      const encrypted = encryptionService.encrypt(JSON.stringify(data));
      const decrypted = JSON.parse(encryptionService.decrypt(encrypted));

      expect(decrypted.authId).toBe(data.authId);
      expect(decrypted.phoneNumber).toBe(data.phoneNumber);
      expect(decrypted.isPhoneNumberVerified).toBe(data.isPhoneNumberVerified);
    });

    it('should produce different ciphertext for same plaintext (due to random IV)', () => {
      const plaintext = 'Same text';

      const encrypted1 = encryptionService.encrypt(plaintext);
      const encrypted2 = encryptionService.encrypt(plaintext);

      expect(encrypted1).not.toBe(encrypted2);
    });

    it('should throw error for tampered ciphertext', () => {
      const plaintext = 'Sensitive data';
      const encrypted = encryptionService.encrypt(plaintext);

      const tampered = encrypted.slice(0, -5) + 'xxxxx';

      expect(() => encryptionService.decrypt(tampered)).toThrow();
    });
  });

});
