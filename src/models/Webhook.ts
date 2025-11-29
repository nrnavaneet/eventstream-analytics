export interface Webhook {
  id: string;
  tenantId: string;
  url: string;
  secret?: string;
  events: string[]; // Event types to subscribe to
  isActive: boolean;
  retryCount: number;
  timeout: number;
  headers?: Record<string, string>;
  createdAt: Date;
  updatedAt: Date;
  lastTriggeredAt?: Date;
  lastErrorAt?: Date;
  lastErrorMessage?: string;
}

export interface CreateWebhookDto {
  url: string;
  secret?: string;
  events: string[];
  headers?: Record<string, string>;
  timeout?: number;
}

export interface WebhookDelivery {
  id: string;
  webhookId: string;
  eventId: string;
  status: 'pending' | 'delivered' | 'failed';
  attemptCount: number;
  responseCode?: number;
  responseBody?: string;
  errorMessage?: string;
  deliveredAt?: Date;
  createdAt: Date;
}



