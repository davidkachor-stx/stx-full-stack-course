import { Resend } from 'resend';
import { ApplicationError } from 'src/errors/ApplicationError';

export interface IEmailService {
  sendTemplate(params: {
    to: string;
    templateId: string;
    variables?: Record<string, string>;
  }): Promise<void>;
}

export function getEmailService(): IEmailService {
  const client = new Resend(process.env.RESEND_API_KEY);

  return {
    async sendTemplate(params) {
      const response = await client.emails.send({
        template: {
          id: params.templateId,
          variables: params.variables
        },
        to: params.to
      });

      if (response.error) {
        throw new ApplicationError('Failed to send email', response.error);
      }
    }
  };
}
