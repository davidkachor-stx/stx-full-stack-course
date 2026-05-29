import { Resend } from 'resend';
import { HttpError } from 'src/api/errors/HttpError';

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
        throw new HttpError(500, 'Failed to send email', { details: response.error.message });
      }
    }
  };
}
