import { AuthError } from './auth.error';

export class VerificationRequiredError extends AuthError {
  constructor() {
    super('Phone number verification required');
    this.name = 'VerificationRequiredError';
  }
}
