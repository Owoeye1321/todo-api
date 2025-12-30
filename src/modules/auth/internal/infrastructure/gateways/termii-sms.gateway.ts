import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { ISmsGateway, SendOtpParams } from '../../application/ports/sms.gateway.port';

@Injectable()
export class TermiiSmsGateway implements ISmsGateway {
  private readonly httpClient: AxiosInstance;
  private readonly apiKey: string;
  private readonly senderId: string;
  private readonly baseUrl: string;
  private readonly logger = new Logger(TermiiSmsGateway.name);

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.getOrThrow<string>('TERMII_API_KEY');
    this.senderId = this.configService.getOrThrow<string>('TERMII_SENDER_ID');
    this.baseUrl = this.configService.get<string>(
      'TERMII_BASE_URL',
      'https://api.ng.termii.com/api',
    );

    this.httpClient = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });
  }

  async sendOtp(params: SendOtpParams): Promise<boolean> {
    try {
      const response = await this.httpClient.post('/api/sms/send', {
        to: params.phoneNumber,
        from: this.senderId,
        sms: `Your verification code is: ${params.otp}. It expires in 10 minutes.`,
        type: 'plain',
        channel: 'generic',
        api_key: this.apiKey,
      });

      return response.status === 200;
    } catch (error) {
      this.logger.error(
        `Failed to send OTP to ${params.phoneNumber}`,
        error instanceof Error ? error.stack : String(error),
      );
      return false;
    }
  }
}
