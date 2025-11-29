export interface Event {
  id: string;
  tenantId: string;
  eventType: string;
  eventName: string;
  source: string;
  properties: Record<string, any>;
  userId?: string;
  sessionId?: string;
  timestamp: Date;
  ingestedAt: Date;
  processedAt?: Date;
  status: 'pending' | 'processed' | 'failed' | 'archived';
  errorMessage?: string;
  metadata?: Record<string, any>;
}

export interface CreateEventDto {
  eventType: string;
  eventName: string;
  source: string;
  properties: Record<string, any>;
  userId?: string;
  sessionId?: string;
  timestamp?: Date;
  metadata?: Record<string, any>;
}

export interface EventFilter {
  tenantId: string;
  eventType?: string;
  eventName?: string;
  source?: string;
  userId?: string;
  startDate?: Date;
  endDate?: Date;
  status?: Event['status'];
  limit?: number;
  offset?: number;
}

export interface EventAggregation {
  eventType: string;
  eventName: string;
  count: number;
  uniqueUsers: number;
  firstOccurrence: Date;
  lastOccurrence: Date;
}



