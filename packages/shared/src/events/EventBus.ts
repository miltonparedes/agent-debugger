import EventEmitter from 'eventemitter3';
import { nanoid } from 'nanoid';
import type { EventType, EventData, EventEnvelope, EventListener } from './types.js';

export interface EventBusConfig {
  maxBufferSize?: number;
  maxRetries?: number;
  backoffMs?: number;
}

export class EventBus {
  private emitter = new EventEmitter();
  private eventBuffer: EventEnvelope[] = [];
  private readonly config: Required<EventBusConfig>;
  
  constructor(config: EventBusConfig = {}) {
    this.config = {
      maxBufferSize: config.maxBufferSize ?? 1000,
      maxRetries: config.maxRetries ?? 3,
      backoffMs: config.backoffMs ?? 100,
    };
  }

  emit<T extends EventType>(
    type: T, 
    data: EventData[T], 
    context?: { sessionId?: string; agentId?: string }
  ): boolean {
    const envelope: EventEnvelope<EventData[T]> = {
      id: nanoid(),
      type,
      timestamp: new Date().toISOString(),
      sessionId: context?.sessionId,
      agentId: context?.agentId,
      data,
    };

    // Add to buffer for replay capability
    this.addToBuffer(envelope);

    try {
      return this.emitter.emit(type, envelope);
    } catch (error) {
      this.handleEmissionError(type, envelope, error);
      return false;
    }
  }

  on<T extends EventType>(
    type: T, 
    listener: EventListener<T>
  ): void {
    this.emitter.on(type, listener);
  }

  once<T extends EventType>(
    type: T, 
    listener: EventListener<T>
  ): void {
    this.emitter.once(type, listener);
  }

  off<T extends EventType>(
    type: T, 
    listener: EventListener<T>
  ): void {
    this.emitter.off(type, listener);
  }

  // Subscribe to events matching a pattern
  onPattern(
    pattern: RegExp, 
    listener: (envelope: EventEnvelope) => void
  ): void {
    const wrappedListener = (envelope: EventEnvelope) => {
      if (pattern.test(envelope.type)) {
        listener(envelope);
      }
    };

    // Listen to all events and filter by pattern
    this.emitter.on('*', wrappedListener);
  }

  // Get recent events from buffer
  getRecentEvents(count?: number): EventEnvelope[] {
    if (count) {
      return this.eventBuffer.slice(-count);
    }
    return [...this.eventBuffer];
  }

  // Get events by type from buffer
  getEventsByType<T extends EventType>(type: T): EventEnvelope<EventData[T]>[] {
    return this.eventBuffer.filter(e => e.type === type) as EventEnvelope<EventData[T]>[];
  }

  // Get events by session ID
  getEventsBySession(sessionId: string): EventEnvelope[] {
    return this.eventBuffer.filter(e => e.sessionId === sessionId);
  }

  // Clear event buffer
  clearBuffer(): void {
    this.eventBuffer = [];
  }

  // Get event counts by type
  getEventCounts(): Record<string, number> {
    return this.eventBuffer.reduce((acc, event) => {
      acc[event.type] = (acc[event.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }

  // Remove all listeners
  removeAllListeners(): void {
    this.emitter.removeAllListeners();
  }

  private addToBuffer(envelope: EventEnvelope): void {
    this.eventBuffer.push(envelope);
    
    // Maintain buffer size limit
    if (this.eventBuffer.length > this.config.maxBufferSize) {
      this.eventBuffer.shift();
    }
  }

  private handleEmissionError(type: EventType, envelope: EventEnvelope, error: unknown): void {
    console.error(`Event emission error for ${type}:`, error);
    
    // Emit system error event if this isn't already a system error
    if (type !== 'system.error') {
      this.emit('system.error', {
        code: 'EVENT_EMISSION_ERROR',
        message: `Failed to emit ${type} event: ${error}`,
        recoverable: true,
        context: { originalEvent: envelope }
      });
    }
  }
}

// Singleton instance for convenience
export const eventBus = new EventBus();