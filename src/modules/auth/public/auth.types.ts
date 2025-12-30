export interface RegisterInput {
  phoneNumber: string;
  countryCode: string;
}

export interface RegisterOutput {
  verificationToken: string;
  message: string;
}

export interface VerifyOtpInput {
  verificationToken: string;
  otp: string;
}

export interface LoginInput {
  phoneNumber: string;
  countryCode: string;
}

export interface LoginOutput {
  accessToken?: string;
  refreshToken?: string;
  verificationToken?: string;
  message: string;
  requiresVerification: boolean;
}

export interface RefreshTokenInput {
  refreshToken: string;
}

export interface TokenOutput {
  accessToken: string;
  refreshToken: string;
}
