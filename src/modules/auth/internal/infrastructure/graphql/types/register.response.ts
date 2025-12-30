import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType({ description: 'Response after registration with OTP sent' })
export default class RegisterResponse {
  @Field(() => String, { description: 'Token to be used for OTP verification' })
  verificationToken: string;

  @Field(() => String, { description: 'Success message' })
  message: string;
}
