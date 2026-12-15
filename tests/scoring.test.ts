// tests/scoring.test.ts
 
import { describe, it, expect } from 'vitest';
import { computePoints, canSubmitPrediction } from '../src/scoring';
 
describe('computePoints', () => {
  describe('R1 - Score exact : 3 points', () => {
    it.each([
      { id: 'T01', prediction: { home: 2, away: 1 }, result: { home: 2, away: 1 } },
      { id: 'T02', prediction: { home: 1, away: 3 }, result: { home: 1, away: 3 } },
      { id: 'T03', prediction: { home: 0, away: 0 }, result: { home: 0, away: 0 } },
      { id: 'T04', prediction: { home: 1, away: 1 }, result: { home: 1, away: 1 } },
      { id: 'T05', prediction: { home: 2, away: 2 }, result: { home: 2, away: 2 } },
    ])('$id - retourne 3 points pour un score exact', ({ prediction, result }) => {
      expect(computePoints(prediction, result)).toBe(3);
    });
  });
 
  describe('R2 - Bonne issue sans score exact : 1 point', () => {
    it.each([
      { id: 'T06', prediction: { home: 2, away: 0 }, result: { home: 3, away: 1 } },
      { id: 'T07', prediction: { home: 0, away: 2 }, result: { home: 1, away: 3 } },
      { id: 'T08', prediction: { home: 1, away: 1 }, result: { home: 2, away: 2 } },
      { id: 'T09', prediction: { home: 0, away: 0 }, result: { home: 1, away: 1 } },
    ])('$id - retourne 1 point pour une bonne issue', ({ prediction, result }) => {
      expect(computePoints(prediction, result)).toBe(1);
    });
  });
 
  describe('R3 - Mauvaise issue : 0 point', () => {
    it.each([
      { id: 'T10', prediction: { home: 2, away: 1 }, result: { home: 1, away: 2 } },
      { id: 'T11', prediction: { home: 1, away: 2 }, result: { home: 2, away: 1 } },
      { id: 'T12', prediction: { home: 2, away: 1 }, result: { home: 1, away: 1 } },
      { id: 'T13', prediction: { home: 1, away: 2 }, result: { home: 2, away: 2 } },
      { id: 'T14', prediction: { home: 1, away: 1 }, result: { home: 2, away: 0 } },
      { id: 'T15', prediction: { home: 0, away: 0 }, result: { home: 0, away: 2 } },
    ])('$id - retourne 0 point pour une mauvaise issue', ({ prediction, result }) => {
      expect(computePoints(prediction, result)).toBe(0);
    });
  });
 
  describe('Validation - Scores invalides', () => {
    it.each([
      {
        id: 'T16',
        prediction: { home: -1, away: 2 },
        result: { home: 1, away: 2 },
      },
      {
        id: 'T17',
        prediction: { home: 1, away: 2 },
        result: { home: -1, away: 2 },
      },
      {
        id: 'T18',
        prediction: { home: 1.5, away: 2 },
        result: { home: 1, away: 2 },
      },
      {
        id: 'T19',
        prediction: { home: 1, away: 2 },
        result: { home: 1.5, away: 2 },
      },
      {
        id: 'T20',
        prediction: { home: NaN, away: 2 },
        result: { home: 1, away: 2 },
      },
      {
        id: 'T21',
        prediction: { home: 1, away: 2 },
        result: { home: NaN, away: 2 },
      },
      {
        id: 'T22',
        prediction: { home: 2, away: -1 },
        result: { home: 2, away: 1 },
      },
      {
        id: 'T23',
        prediction: { home: 2, away: 1.5 },
        result: { home: 2, away: 1 },
      },
      {
        id: 'T24',
        prediction: { home: 2, away: NaN },
        result: { home: 2, away: 1 },
      },
      {
        id: 'T25',
        prediction: { home: 2, away: 1 },
        result: { home: 2, away: -1 },
      },
      {
        id: 'T26',
        prediction: { home: 2, away: 1 },
        result: { home: 2, away: 1.5 },
      },
      {
        id: 'T27',
        prediction: { home: 2, away: 1 },
        result: { home: 2, away: NaN },
      },
    ])('$id - lève une erreur pour un score invalide', ({ prediction, result }) => {
      expect(() => computePoints(prediction, result)).toThrow();
    });
  });
});
 
describe('canSubmitPrediction', () => {
  describe('R4 - Pronostic avant le coup d’envoi', () => {
    it.each([
      {
        id: 'T01',
        kickoff: '2026-12-05T20:00:00Z',
        now: '2026-12-05T19:00:00Z',
      },
      {
        id: 'T02',
        kickoff: '2026-12-05T20:00:00Z',
        now: '2026-12-05T19:59:00Z',
      },
      {
        id: 'T03',
        kickoff: '2026-12-05T20:00:00Z',
        now: '2026-12-05T19:59:59Z',
      },
      {
        id: 'T04',
        kickoff: '2026-12-05T20:00:00.000Z',
        now: '2026-12-05T19:59:59.999Z',
      },
    ])('$id - accepte un pronostic avant le coup d’envoi', ({ kickoff, now }) => {
      expect(canSubmitPrediction(kickoff, now)).toBe(true);
    });
  });
 
  describe('R4 - Pronostic au coup d’envoi ou après', () => {
    it.each([
      {
        id: 'T05',
        kickoff: '2026-12-05T20:00:00Z',
        now: '2026-12-05T20:00:00Z',
      },
      {
        id: 'T06',
        kickoff: '2026-12-05T20:00:00.000Z',
        now: '2026-12-05T20:00:00.001Z',
      },
      {
        id: 'T07',
        kickoff: '2026-12-05T20:00:00Z',
        now: '2026-12-05T20:00:01Z',
      },
      {
        id: 'T08',
        kickoff: '2026-12-05T20:00:00Z',
        now: '2026-12-05T20:01:00Z',
      },
      {
        id: 'T09',
        kickoff: '2026-12-05T20:00:00Z',
        now: '2026-12-05T21:00:00Z',
      },
    ])('$id - refuse un pronostic au coup d’envoi ou après', ({ kickoff, now }) => {
      expect(canSubmitPrediction(kickoff, now)).toBe(false);
    });
  });
 
  describe('R4 - Comparaison des fuseaux horaires en UTC', () => {
    it.each([
      {
        id: 'T10',
        kickoff: '2026-12-05T20:00:00Z',
        now: '2026-12-05T20:30:00+02:00',
        expected: true,
      },
      {
        id: 'T11',
        kickoff: '2026-12-05T20:00:00Z',
        now: '2026-12-05T22:00:00+02:00',
        expected: false,
      },
      {
        id: 'T12',
        kickoff: '2026-12-05T20:00:00Z',
        now: '2026-12-05T22:30:00+02:00',
        expected: false,
      },
      {
        id: 'T13',
        kickoff: '2026-12-05T20:00:00Z',
        now: '2026-12-05T14:00:00-05:00',
        expected: true,
      },
      {
        id: 'T14',
        kickoff: '2026-12-05T20:00:00Z',
        now: '2026-12-05T15:00:00-05:00',
        expected: false,
      },
      {
        id: 'T15',
        kickoff: '2026-12-05T20:00:00Z',
        now: '2026-12-05T16:00:00-05:00',
        expected: false,
      },
      {
        id: 'T16',
        kickoff: '2026-12-05T22:00:00+02:00',
        now: '2026-12-05T19:00:00Z',
        expected: true,
      },
      {
        id: 'T17',
        kickoff: '2026-12-05T22:00:00+02:00',
        now: '2026-12-05T20:00:00Z',
        expected: false,
      },
      {
        id: 'T18',
        kickoff: '2026-12-05T22:00:00+02:00',
        now: '2026-12-05T21:00:00Z',
        expected: false,
      },
    ])('$id - compare correctement les instants UTC', ({ kickoff, now, expected }) => {
      expect(canSubmitPrediction(kickoff, now)).toBe(expected);
    });
  });
 
  describe('R4 - Changement de jour', () => {
    it.each([
      {
        id: 'T19',
        kickoff: '2026-12-05T20:00:00Z',
        now: '2026-12-04T23:59:59Z',
        expected: true,
      },
      {
        id: 'T20',
        kickoff: '2026-12-05T20:00:00Z',
        now: '2026-12-06T00:00:00Z',
        expected: false,
      },
    ])('$id - gère correctement le changement de jour', ({ kickoff, now, expected }) => {
      expect(canSubmitPrediction(kickoff, now)).toBe(expected);
    });
  });
 
  describe('Validation - Dates invalides', () => {
    it.each([
      {
        id: 'T21',
        kickoff: 'invalid-date',
        now: '2026-12-05T19:00:00Z',
      },
      {
        id: 'T22',
        kickoff: '2026-12-05T20:00:00Z',
        now: 'invalid-date',
      },
      {
        id: 'T23',
        kickoff: 'invalid-date',
        now: 'invalid-date',
      },
      {
        id: 'T24',
        kickoff: '2026-13-05T20:00:00Z',
        now: '2026-12-05T19:00:00Z',
      },
      {
        id: 'T25',
        kickoff: '2026-12-05T20:00:00Z',
        now: '2026-13-05T19:00:00Z',
      },
    ])('$id - lève une erreur pour une date invalide', ({ kickoff, now }) => {
      expect(() => canSubmitPrediction(kickoff, now)).toThrow();
    });
  });
});
