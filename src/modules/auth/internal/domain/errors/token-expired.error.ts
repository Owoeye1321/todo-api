import { AuthError } from './auth.error';

export class TokenExpiredError extends AuthError {
  constructor() {
    super('Token has expired');
    this.name = 'TokenExpiredError';
  }
}
