import {
  parsePhoneNumberFromString,
  CountryCode,
  isValidPhoneNumber,
  isSupportedCountry,
} from 'libphonenumber-js';
import { InvalidPhoneNumberError } from '../errors/invalid-phone-number.error';
import { InvalidCountryCodeError } from '../errors/invalid-country-code.error';

export class PhoneNumber {
  private constructor(
    public readonly value: string,
    public readonly countryCode: string,
    public readonly nationalNumber: string,
  ) { }

  private static isValidCountryCode(code: string): code is CountryCode {
    return isSupportedCountry(code as CountryCode);
  }

  static create(phoneNumber: string, countryCode: string): PhoneNumber {
    const upperCountryCode = countryCode.toUpperCase();

    if (!this.isValidCountryCode(upperCountryCode)) {
      throw new InvalidCountryCodeError(countryCode);
    }

    if (!isValidPhoneNumber(phoneNumber, upperCountryCode)) {
      throw new InvalidPhoneNumberError(phoneNumber);
    }

    const parsed = parsePhoneNumberFromString(phoneNumber, upperCountryCode);

    if (!parsed?.isValid()) {
      throw new InvalidPhoneNumberError(phoneNumber);
    }

    return new PhoneNumber(
      parsed.format('E.164'),
      upperCountryCode,
      parsed.nationalNumber,
    );
  }

  toString(): string {
    return this.value;
  }
}
