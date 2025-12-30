import { Resolver, Mutation, Args, Query } from '@nestjs/graphql';
import { UseFilters } from '@nestjs/common';
import { AuthService } from '../../../application/services/auth.service';
import { RegisterInput, LoginInput, VerifyOtpInput, RefreshTokenInput } from '../inputs';
import { RegisterResponse, LoginResponse, TokenResponse } from '../types';
import { AuthExceptionFilter } from '../../filters/auth-exception.filter';

@Resolver()
@UseFilters(AuthExceptionFilter)
export default class AuthResolver {
  constructor(private readonly authService: AuthService) { }

  @Query(() => String, { description: 'Health check for auth service' })
  authHealth(): string {
    return 'Auth service is running';
  }

  @Mutation(() => RegisterResponse, {
    description: 'Register a new user with phone number and send OTP for verification',
  })
  async register(@Args('input') input: RegisterInput): Promise<RegisterResponse> {
    return this.authService.register(input);
  }

  @Mutation(() => LoginResponse, {
    description: 'Login user by phone number - sends OTP for verification',
  })
  async login(@Args('input') input: LoginInput): Promise<LoginResponse> {
    return this.authService.login(input);
  }

  @Mutation(() => TokenResponse, {
    description: 'Verify OTP and receive access and refresh tokens',
  })
  async verifyOtp(@Args('input') input: VerifyOtpInput): Promise<TokenResponse> {
    return this.authService.verifyOtp(input);
  }

  @Mutation(() => TokenResponse, {
    description: 'Refresh access token using a valid refresh token',
  })
  async refreshTokens(@Args('input') input: RefreshTokenInput): Promise<TokenResponse> {
    return this.authService.refreshTokens(input);
  }
}
