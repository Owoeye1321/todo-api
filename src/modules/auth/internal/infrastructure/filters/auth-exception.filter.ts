import { ExceptionFilter, Catch, HttpStatus } from '@nestjs/common';
import { GraphQLError } from 'graphql';
import { AuthError } from '../../domain/errors/auth.error';
import { InvalidPhoneNumberError } from '../../domain/errors/invalid-phone-number.error';
import { PhoneNumberAlreadyExistsError } from '../../domain/errors/phone-number-already-exists.error';
import { InvalidOtpError } from '../../domain/errors/invalid-otp.error';
import { OtpExpiredError } from '../../domain/errors/otp-expired.error';
import { InvalidTokenError } from '../../domain/errors/invalid-token.error';
import { TokenExpiredError } from '../../domain/errors/token-expired.error';
import { AuthNotFoundError } from '../../domain/errors/auth-not-found.error';
import { VerificationRequiredError } from '../../domain/errors/verification-required.error';

@Catch(AuthError)
export class AuthExceptionFilter implements ExceptionFilter {
  private readonly statusCodeMap: Map<string, HttpStatus> = new Map([
    [InvalidPhoneNumberError.name, HttpStatus.BAD_REQUEST],
    [PhoneNumberAlreadyExistsError.name, HttpStatus.CONFLICT],
    [InvalidOtpError.name, HttpStatus.BAD_REQUEST],
    [OtpExpiredError.name, HttpStatus.BAD_REQUEST],
    [InvalidTokenError.name, HttpStatus.UNAUTHORIZED],
    [TokenExpiredError.name, HttpStatus.UNAUTHORIZED],
    [AuthNotFoundError.name, HttpStatus.NOT_FOUND],
    [VerificationRequiredError.name, HttpStatus.FORBIDDEN],
  ]);

  catch(exception: AuthError): void {
    const statusCode =
      this.statusCodeMap.get(exception.name) || HttpStatus.INTERNAL_SERVER_ERROR;

    throw new GraphQLError(exception.message, {
      extensions: {
        code: exception.name,
        statusCode,
      },
    });
  }
}
