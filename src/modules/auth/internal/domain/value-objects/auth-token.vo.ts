export interface TokenPayload {
  phoneNumber: string;
  expirationDate: Date;
  authId: string;
  isPhoneNumberVerified: boolean;
}

export class AuthToken {
  private constructor(
    public readonly token: string,
    public readonly payload: TokenPayload,
  ) {}

  static create(token: string, payload: TokenPayload): AuthToken {
    return new AuthToken(token, payload);
  }

  isExpired(): boolean {
    return new Date() > this.payload.expirationDate;
  }

  toString(): string {
    return this.token;
  }
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}
