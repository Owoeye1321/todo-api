import { AuthError } from './auth.error';

export class AuthNotFoundError extends AuthError {
  constructor() {
    super('Phone number not found');
    this.name = 'AuthNotFoundError';
  }
}
