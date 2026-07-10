import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private readonly config: ConfigService) {}

  private get shouldSendEmail(): boolean {
    if (this.config.get<string>('NODE_ENV') === 'production') return true;
    return this.config.get<string>('SEND_EMAIL_ON_DEV') === 'true';
  }

  private getTransporter(): nodemailer.Transporter {
    if (!this.transporter) {
      this.transporter = nodemailer.createTransport({
        host: this.config.getOrThrow<string>('SMTP_HOST'),
        port: this.config.get<number>('SMTP_PORT', 587),
        secure: false,
        auth: {
          user: this.config.getOrThrow<string>('SMTP_USER'),
          pass: this.config.getOrThrow<string>('SMTP_PASS'),
        },
      });
    }
    return this.transporter;
  }

  async sendOtp(to: string, otp: string): Promise<void> {
    if (!this.shouldSendEmail) {
      this.logger.log(
        `\n` +
          `┌───────────────────────────────────────────┐\n` +
          `│  OTP (correo simulado, no enviado)        │\n` +
          `├───────────────────────────────────────────┤\n` +
          `│  Para:   ${to}\n` +
          `│  Código: ${otp}\n` +
          `│  Expira: 10 minutos\n` +
          `└───────────────────────────────────────────┘`,
      );
      return;
    }

    const from = this.config.getOrThrow<string>('MAIL_FROM');
    await this.getTransporter().sendMail({
      from,
      to,
      subject: 'Código de verificación — Clínica',
      text: `Tu código de verificación es: ${otp}\n\nExpira en 10 minutos. Si no lo solicitaste, ignora este mensaje.`,
      html: `
        <p>Tu código de verificación es:</p>
        <h2 style="letter-spacing: 4px;">${otp}</h2>
        <p>Expira en 10 minutos. Si no lo solicitaste, ignora este mensaje.</p>
      `,
    });
  }
}
