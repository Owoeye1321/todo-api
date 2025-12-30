import { Injectable } from '@nestjs/common';
import { ISmsGateway, SendOtpParams } from '../../application/ports/sms.gateway.port';

@Injectable()
export class MockSmsGateway implements ISmsGateway {

  async sendOtp(params: SendOtpParams): Promise<boolean> {
    return true;
  }
}
