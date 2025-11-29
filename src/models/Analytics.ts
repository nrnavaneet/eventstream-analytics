export interface TimeSeriesData {
  timestamp: Date;
  value: number;
  label?: string;
}

export interface EventMetrics {
  totalEvents: number;
  uniqueUsers: number;
  uniqueSessions: number;
  eventsByType: Record<string, number>;
  eventsBySource: Record<string, number>;
  topEvents: Array<{
    eventName: string;
    count: number;
  }>;
}

export interface DashboardMetrics {
  tenantId: string;
  period: 'hour' | 'day' | 'week' | 'month';
  startDate: Date;
  endDate: Date;
  totalEvents: number;
  uniqueUsers: number;
  uniqueSessions: number;
  eventsOverTime: TimeSeriesData[];
  topEventTypes: Array<{
    eventType: string;
    count: number;
    percentage: number;
  }>;
  topSources: Array<{
    source: string;
    count: number;
    percentage: number;
  }>;
  userActivity: Array<{
    userId: string;
    eventCount: number;
    lastActivity: Date;
  }>;
}

export interface AggregationQuery {
  tenantId: string;
  eventType?: string;
  eventName?: string;
  source?: string;
  groupBy: 'hour' | 'day' | 'week' | 'month';
  startDate: Date;
  endDate: Date;
  metrics: ('count' | 'uniqueUsers' | 'uniqueSessions')[];
}



