import { v4 as uuidv4 } from 'uuid';

export function generateId(): string {
  return uuidv4();
}

export function generateApiKey(): string {
  return `esk_${require('crypto').randomBytes(32).toString('hex')}`;
}

export function sanitizeString(input: string): string {
  // TODO: Implement proper sanitization
  // TODO: Handle special characters
  return input.trim();
}

export function parseDate(dateString: string | undefined): Date | null {
  if (!dateString) {
    return null;
  }

  const date = new Date(dateString);
  return isNaN(date.getTime()) ? null : date;
}

export function formatDate(date: Date): string {
  return date.toISOString();
}

export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function retry<T>(
  fn: () => Promise<T>,
  maxAttempts: number = 3,
  delayMs: number = 1000
): Promise<T> {
  return new Promise(async (resolve, reject) => {
    let lastError: Error;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const result = await fn();
        return resolve(result);
      } catch (error) {
        lastError = error as Error;
        if (attempt < maxAttempts) {
          await delay(delayMs * attempt); // Exponential backoff
        }
      }
    }

    reject(lastError!);
  });
}

// TODO: Add more utility functions
// TODO: Add data transformation helpers
// TODO: Add validation helpers



