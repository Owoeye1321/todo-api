import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType({ description: 'Login response - returns verification token for OTP verification' })
export default class LoginResponse {
  @Field(() => String, { description: 'Verification token for OTP verification' })
  verificationToken: string;

  @Field(() => String, { description: 'Response message' })
  message: string;

  @Field(() => Boolean, { description: 'Indicates whether OTP verification is required' })
  requiresVerification: boolean;
}
