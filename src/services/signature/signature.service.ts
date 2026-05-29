import crypto from 'crypto';

export interface ISignatureService {
  generate(...parts: string[]): string;
  isEqual(a: string, b: string): boolean;
}

export function getSignatureService(): ISignatureService {
  return {
    generate(...parts) {
      const hmac = crypto.createHmac('sha256', process.env.SIGNATURE_KEY);

      for (const part of parts) {
        hmac.update(part);
      }

      return hmac.digest('hex');
    },

    isEqual(a, b) {
      const bufA = Buffer.from(a);
      const bufB = Buffer.from(b);

      if (bufA.length !== bufB.length) {
        return false;
      }

      return crypto.timingSafeEqual(bufA, bufB);
    }
  };
}
