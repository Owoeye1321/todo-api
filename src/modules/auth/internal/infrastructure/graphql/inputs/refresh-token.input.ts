import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsString } from 'class-validator';

@InputType({ description: 'Input for refreshing tokens' })
export default class RefreshTokenInput {
  @Field(() => String, { description: 'Refresh token to obtain new access tokens' })
  @IsNotEmpty()
  @IsString()
  refreshToken: string;
}
