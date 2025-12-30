import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType({ description: 'Token response containing access and refresh tokens' })
export default class TokenResponse {
  @Field(() => String, { description: 'JWT access token for authenticating API requests' })
  accessToken: string;

  @Field(() => String, { description: 'JWT refresh token for obtaining new access tokens' })
  refreshToken: string;
}
