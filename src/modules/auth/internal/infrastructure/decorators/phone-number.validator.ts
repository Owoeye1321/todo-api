import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import { isValidPhoneNumber, CountryCode } from 'libphonenumber-js';

@ValidatorConstraint({ name: 'phoneNumber', async: false })
export class PhoneNumberValidator implements ValidatorConstraintInterface {
  validate(phoneNumber: string, args: ValidationArguments): boolean {
    const object = args.object as Record<string, unknown>;
    const countryCode = object['countryCode'] as string;

    if (!countryCode || !phoneNumber) {
      return false;
    }

    try {
      return isValidPhoneNumber(phoneNumber, countryCode.toUpperCase() as CountryCode);
    } catch {
      return false;
    }
  }

  defaultMessage(): string {
    return 'Invalid phone number for the specified country code';
  }
}
