import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsString, Validate } from 'class-validator';
import { PhoneNumberValidator } from '../../decorators/phone-number.validator';

@InputType({ description: 'Input for user registration' })
export default class RegisterInput {
  @Field(() => String, { description: 'User phone number' })
  @IsNotEmpty()
  @IsString()
  @Validate(PhoneNumberValidator)
  phoneNumber: string;

  @Field(() => String, { description: 'Country code for the phone number' })
  @IsNotEmpty()
  @IsString()
  countryCode: string;
}
