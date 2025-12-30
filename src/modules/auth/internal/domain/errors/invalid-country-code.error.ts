import { AuthError } from './auth.error';

export class InvalidCountryCodeError extends AuthError {
  constructor(countryCode: string) {
    super(`Invalid country code: ${countryCode}`);
    this.name = 'InvalidCountryCodeError';
  }
}
