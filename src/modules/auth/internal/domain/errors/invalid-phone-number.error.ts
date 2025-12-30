import { AuthError } from './auth.error';

export class InvalidPhoneNumberError extends AuthError {
  constructor(phoneNumber: string) {
    super(`Invalid phone number: ${phoneNumber}`);
    this.name = 'InvalidPhoneNumberError';
  }
}
