import {
  RegisterInput,
  RegisterOutput,
  LoginInput,
  LoginOutput,
  VerifyOtpInput,
  RefreshTokenInput,
  TokenOutput,
} from './auth.types';

export interface IAuthService {
  register(dto: RegisterInput): Promise<RegisterOutput>;
  verifyOtp(dto: VerifyOtpInput): Promise<TokenOutput>;
  login(dto: LoginInput): Promise<LoginOutput>;
  refreshTokens(dto: RefreshTokenInput): Promise<TokenOutput>;
}
