import { AuthError } from './auth.error';

export class PhoneNumberAlreadyExistsError extends AuthError {
  constructor(phoneNumber: string) {
    super(`Phone number already registered: ${phoneNumber}`);
    this.name = 'PhoneNumberAlreadyExistsError';
  }
}
