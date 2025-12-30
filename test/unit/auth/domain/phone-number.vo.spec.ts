import { PhoneNumber } from '@modules/auth/internal/domain/value-objects/phone-number.vo';
import { InvalidPhoneNumberError } from '@modules/auth/internal/domain/errors/invalid-phone-number.error';
import { InvalidCountryCodeError } from '@modules/auth/internal/domain/errors/invalid-country-code.error';

describe('PhoneNumber Value Object', () => {
  describe('create', () => {
    it('should create a valid phone number with Nigerian country code', () => {
      const phoneNumber = PhoneNumber.create('08012345678', 'NG');

      expect(phoneNumber.value).toBe('+2348012345678');
      expect(phoneNumber.countryCode).toBe('NG');
      expect(phoneNumber.nationalNumber).toBe('8012345678');
    });

    it('should create a valid phone number with US country code', () => {
      const phoneNumber = PhoneNumber.create('2025551234', 'US');

      expect(phoneNumber.value).toBe('+12025551234');
      expect(phoneNumber.countryCode).toBe('US');
    });

    it('should create a valid phone number with UK country code', () => {
      const phoneNumber = PhoneNumber.create('07911123456', 'GB');

      expect(phoneNumber.value).toBe('+447911123456');
      expect(phoneNumber.countryCode).toBe('GB');
    });

    it('should handle lowercase country code', () => {
      const phoneNumber = PhoneNumber.create('08012345678', 'ng');

      expect(phoneNumber.countryCode).toBe('NG');
    });

    it('should throw InvalidPhoneNumberError for invalid phone number', () => {
      expect(() => PhoneNumber.create('123', 'NG')).toThrow(InvalidPhoneNumberError);
    });

    it('should throw InvalidCountryCodeError for invalid country code', () => {
      expect(() => PhoneNumber.create('08012345678', 'XX')).toThrow(InvalidCountryCodeError);
    });

    it('should throw InvalidPhoneNumberError for empty phone number', () => {
      expect(() => PhoneNumber.create('', 'NG')).toThrow(InvalidPhoneNumberError);
    });
  });

  describe('toString', () => {
    it('should return the E.164 formatted phone number', () => {
      const phoneNumber = PhoneNumber.create('08012345678', 'NG');

      expect(phoneNumber.toString()).toBe('+2348012345678');
    });
  });
});
