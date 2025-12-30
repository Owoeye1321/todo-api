import { AuthEntity } from '../../domain/entities/auth.entity';

export interface IAuthRepository {
  findByPhoneNumber(phoneNumber: string): Promise<AuthEntity | null>;
  findById(id: string): Promise<AuthEntity | null>;
  create(auth: AuthEntity): Promise<AuthEntity>;
}
