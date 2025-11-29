import { EventService } from '../services/EventService';
import { logger } from '../utils/logger';
import { config } from '../config/config';

export class EventProcessor {
  private eventService: EventService;
  private intervalId?: NodeJS.Timeout;
  private isRunning: boolean = false;

  constructor() {
    this.eventService = new EventService();
  }

  start(): void {
    if (this.isRunning) {
      logger.warn('Event processor is already running');
      return;
    }

    this.isRunning = true;
    logger.info('Event processor started');

    // Process events immediately
    this.processEvents();

    // Then process on interval
    this.intervalId = setInterval(() => {
      this.processEvents();
    }, config.events.processingInterval);
  }

  stop(): void {
    if (!this.isRunning) {
      return;
    }

    this.isRunning = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }

    logger.info('Event processor stopped');
  }

  private async processEvents(): Promise<void> {
    try {
      await this.eventService.processPendingEvents();
    } catch (error) {
      logger.error('Error processing events', { error });
      // TODO: Add error alerting
      // TODO: Add circuit breaker pattern
    }
  }

  // TODO: Add distributed processing support
  // TODO: Add priority queue for events
  // TODO: Add event batching optimization
}



