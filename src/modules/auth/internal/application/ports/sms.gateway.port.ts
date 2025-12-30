export interface SendOtpParams {
  phoneNumber: string;
  otp: string;
}

export interface ISmsGateway {
  sendOtp(params: SendOtpParams): Promise<boolean>;
}
