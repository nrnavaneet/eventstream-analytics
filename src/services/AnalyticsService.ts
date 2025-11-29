import { EventRepository } from '../repositories/EventRepository';
import { EventMetrics, EventAggregation } from '../models/Analytics';
import { logger } from '../utils/logger';

export class AnalyticsService {
  private eventRepo: EventRepository;

  constructor() {
    this.eventRepo = new EventRepository();
  }

  async getEventMetrics(
    tenantId: string,
    startDate: Date,
    endDate: Date
  ): Promise<EventMetrics> {
    // TODO: Cache these results
    // TODO: Optimize queries - currently makes multiple DB calls

    const events = await this.eventRepo.findByFilter({
      tenantId,
      startDate,
      endDate,
      status: 'processed',
    });

    const uniqueUsers = new Set(events.map(e => e.userId).filter(Boolean));
    const uniqueSessions = new Set(events.map(e => e.sessionId).filter(Boolean));

    const eventsByType: Record<string, number> = {};
    const eventsBySource: Record<string, number> = {};
    const eventsByName: Record<string, number> = {};

    events.forEach(event => {
      eventsByType[event.eventType] = (eventsByType[event.eventType] || 0) + 1;
      eventsBySource[event.source] = (eventsBySource[event.source] || 0) + 1;
      eventsByName[event.eventName] = (eventsByName[event.eventName] || 0) + 1;
    });

    const topEvents = Object.entries(eventsByName)
      .map(([eventName, count]) => ({ eventName, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      totalEvents: events.length,
      uniqueUsers: uniqueUsers.size,
      uniqueSessions: uniqueSessions.size,
      eventsByType,
      eventsBySource,
      topEvents,
    };
  }

  async getAggregations(
    tenantId: string,
    startDate: Date,
    endDate: Date
  ): Promise<EventAggregation[]> {
    return this.eventRepo.getAggregations(tenantId, startDate, endDate);
  }

  // TODO: Add time series aggregation
  // TODO: Add custom metric calculations
  // TODO: Add predictive analytics
}



