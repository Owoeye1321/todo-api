import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsString, Length } from 'class-validator';

@InputType({ description: 'Input for OTP verification' })
export default class VerifyOtpInput {
  @Field(() => String, { description: 'Verification token received from register or login' })
  @IsNotEmpty()
  @IsString()
  verificationToken: string;

  @Field(() => String, { description: '6-digit OTP code sent via SMS' })
  @IsNotEmpty()
  @IsString()
  @Length(6, 6)
  otp: string;
}
