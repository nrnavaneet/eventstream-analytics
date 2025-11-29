// LEGACY EVENT AGGREGATOR - TODO: Migrate to new analytics service by Q3 2024
// This service uses old aggregation logic and should be replaced
// Use AnalyticsService instead for new features

import { logger } from '../../utils/logger';

export class LegacyEventAggregator {
  /**
   * Legacy aggregation method using simple counting.
   * Deprecated - use AnalyticsService.getEventMetrics() instead
   */
  async aggregateEvents(tenantId: string, startDate: Date, endDate: Date): Promise<any> {
    logger.warn('Using legacy event aggregator', { tenantId });
    
    // TODO: Remove this method after migration
    // TODO: Migrate existing aggregations to new format
    // TODO: Update all call sites
    
    return {
      total: 0,
      byType: {},
      bySource: {},
      // Old format - incompatible with new analytics
    };
  }

  /**
   * Legacy method for calculating daily stats.
   * Inefficient - should use time-series aggregation instead
   */
  async getDailyStats(tenantId: string, days: number): Promise<any[]> {
    // TODO: Replace with time-series query
    // TODO: This method makes N queries for N days - very inefficient
    const stats: any[] = [];
    
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      // TODO: Implement actual query
      stats.push({ date, count: 0 });
    }
    
    return stats;
  }
}



