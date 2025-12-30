import { AuthEntity } from '@modules/auth/internal/domain/entities/auth.entity';
import { PhoneNumber } from '@modules/auth/internal/domain/value-objects/phone-number.vo';

describe('AuthEntity', () => {
  const mockPhoneNumber = PhoneNumber.create('08012345678', 'NG');

  describe('create', () => {
    it('should create an auth entity with default values', () => {
      const auth = AuthEntity.create({
        id: 'auth-id-123',
        phoneNumber: mockPhoneNumber,
      });

      expect(auth.id).toBe('auth-id-123');
      expect(auth.phoneNumber.value).toBe('+2348012345678');
      expect(auth.isPhoneNumberVerified).toBe(false);
      expect(auth.createdAt).toBeInstanceOf(Date);
      expect(auth.updatedAt).toBeInstanceOf(Date);
    });

    it('should create an auth entity with custom values', () => {
      const createdAt = new Date('2024-01-01');
      const updatedAt = new Date('2024-01-02');

      const auth = AuthEntity.create({
        id: 'auth-id-123',
        phoneNumber: mockPhoneNumber,
        isPhoneNumberVerified: true,
        createdAt,
        updatedAt,
      });

      expect(auth.isPhoneNumberVerified).toBe(true);
      expect(auth.createdAt).toBe(createdAt);
      expect(auth.updatedAt).toBe(updatedAt);
    });
  });

  describe('markAsVerified', () => {
    it('should return a new auth entity with isPhoneNumberVerified set to true', () => {
      const auth = AuthEntity.create({
        id: 'auth-id-123',
        phoneNumber: mockPhoneNumber,
        isPhoneNumberVerified: false,
      });

      const verifiedAuth = auth.markAsVerified();

      expect(verifiedAuth.isPhoneNumberVerified).toBe(true);
      expect(verifiedAuth.id).toBe(auth.id);
      expect(verifiedAuth.phoneNumber).toBe(auth.phoneNumber);
    });

    it('should update the updatedAt timestamp', () => {
      const oldDate = new Date('2024-01-01');
      const auth = AuthEntity.create({
        id: 'auth-id-123',
        phoneNumber: mockPhoneNumber,
        updatedAt: oldDate,
      });

      const verifiedAuth = auth.markAsVerified();

      expect(verifiedAuth.updatedAt.getTime()).toBeGreaterThan(oldDate.getTime());
    });
  });
});
