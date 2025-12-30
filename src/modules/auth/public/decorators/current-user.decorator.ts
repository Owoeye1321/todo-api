import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { TokenPayload } from '../../internal/domain/value-objects/auth-token.vo';

export const CurrentUser = createParamDecorator(
  (data: keyof TokenPayload | undefined, context: ExecutionContext) => {
    const ctx = GqlExecutionContext.create(context);
    const user = ctx.getContext().req.user as TokenPayload;

    return data ? user?.[data] : user;
  },
);
