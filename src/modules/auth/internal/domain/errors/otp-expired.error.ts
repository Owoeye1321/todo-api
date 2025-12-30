import { AuthError } from './auth.error';

export class OtpExpiredError extends AuthError {
  constructor() {
    super('OTP has expired');
    this.name = 'OtpExpiredError';
  }
}
