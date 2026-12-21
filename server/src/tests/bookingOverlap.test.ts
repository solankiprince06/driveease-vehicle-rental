import { describe, it, expect } from 'vitest';
import {
  doIntervalsOverlap,
  calculateTotalDays,
  validateBookingDates
} from '../utils/bookingOverlap.js';

describe('Booking Overlap Business Logic', () => {
  describe('doIntervalsOverlap', () => {
    const baseStart = new Date('2026-12-10T10:00:00Z');
    const baseEnd = new Date('2026-12-15T10:00:00Z');

    it('should detect overlap when new booking starts during an existing booking', () => {
      const newStart = new Date('2026-12-12T10:00:00Z');
      const newEnd = new Date('2026-12-18T10:00:00Z');
      expect(doIntervalsOverlap(baseStart, baseEnd, newStart, newEnd)).toBe(true);
    });

    it('should detect overlap when new booking ends during an existing booking', () => {
      const newStart = new Date('2026-12-08T10:00:00Z');
      const newEnd = new Date('2026-12-12T10:00:00Z');
      expect(doIntervalsOverlap(baseStart, baseEnd, newStart, newEnd)).toBe(true);
    });

    it('should detect overlap when new booking completely encompasses existing booking', () => {
      const newStart = new Date('2026-12-05T10:00:00Z');
      const newEnd = new Date('2026-12-20T10:00:00Z');
      expect(doIntervalsOverlap(baseStart, baseEnd, newStart, newEnd)).toBe(true);
    });

    it('should detect overlap when new booking is inside existing booking', () => {
      const newStart = new Date('2026-12-11T10:00:00Z');
      const newEnd = new Date('2026-12-14T10:00:00Z');
      expect(doIntervalsOverlap(baseStart, baseEnd, newStart, newEnd)).toBe(true);
    });

    it('should detect overlap for identical intervals', () => {
      expect(doIntervalsOverlap(baseStart, baseEnd, baseStart, baseEnd)).toBe(true);
    });

    it('should NOT detect overlap when new booking ends before existing booking starts', () => {
      const newStart = new Date('2026-12-01T10:00:00Z');
      const newEnd = new Date('2026-12-05T10:00:00Z');
      expect(doIntervalsOverlap(baseStart, baseEnd, newStart, newEnd)).toBe(false);
    });

    it('should NOT detect overlap when new booking starts after existing booking ends', () => {
      const newStart = new Date('2026-12-20T10:00:00Z');
      const newEnd = new Date('2026-12-25T10:00:00Z');
      expect(doIntervalsOverlap(baseStart, baseEnd, newStart, newEnd)).toBe(false);
    });

    it('should NOT detect overlap when intervals touch at the exact boundary (adjacent rentals)', () => {
      // Booking A ends at 10:00, Booking B starts at 10:00
      const adjacentStart = new Date('2026-12-15T10:00:00Z');
      const adjacentEnd = new Date('2026-12-18T10:00:00Z');
      expect(doIntervalsOverlap(baseStart, baseEnd, adjacentStart, adjacentEnd)).toBe(false);
    });
  });

  describe('calculateTotalDays', () => {
    it('should calculate 1 day for 24-hour interval', () => {
      const start = new Date('2026-12-10T09:00:00Z');
      const end = new Date('2026-12-11T09:00:00Z');
      expect(calculateTotalDays(start, end)).toBe(1);
    });

    it('should calculate 5 days for 5-day interval', () => {
      const start = new Date('2026-12-10T00:00:00Z');
      const end = new Date('2026-12-15T00:00:00Z');
      expect(calculateTotalDays(start, end)).toBe(5);
    });

    it('should round up partial days to the next full day', () => {
      const start = new Date('2026-12-10T00:00:00Z');
      const end = new Date('2026-12-11T12:00:00Z'); // 1.5 days -> 2 days
      expect(calculateTotalDays(start, end)).toBe(2);
    });

    it('should return 0 when end date is equal or before start date', () => {
      const start = new Date('2026-12-15T00:00:00Z');
      const end = new Date('2026-12-10T00:00:00Z');
      expect(calculateTotalDays(start, end)).toBe(0);
    });
  });

  describe('validateBookingDates', () => {
    it('should accept valid future dates', () => {
      const futureStart = new Date(Date.now() + 86400000 * 2); // 2 days in future
      const futureEnd = new Date(Date.now() + 86400000 * 5); // 5 days in future
      const result = validateBookingDates(futureStart, futureEnd);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should reject past start dates', () => {
      const pastStart = new Date('2020-01-01');
      const futureEnd = new Date(Date.now() + 86400000 * 5);
      const result = validateBookingDates(pastStart, futureEnd);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('past');
    });

    it('should reject end dates that are before start date', () => {
      const start = new Date(Date.now() + 86400000 * 5);
      const end = new Date(Date.now() + 86400000 * 2);
      const result = validateBookingDates(start, end);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('after start date');
    });

    it('should reject identical start and end dates', () => {
      const sameDate = new Date(Date.now() + 86400000 * 2);
      const result = validateBookingDates(sameDate, sameDate);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('after start date');
    });
  });
});

