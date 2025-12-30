import { AuthError } from './auth.error';

export class InvalidOtpError extends AuthError {
  constructor() {
    super('Invalid OTP');
    this.name = 'InvalidOtpError';
  }
}
