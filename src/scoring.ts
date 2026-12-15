// src/scoring.ts

export type Score = {
  home: number;
  away: number;
};

/**
 * Vérifie qu'un score contient deux entiers positifs ou nuls et finis.
 */
function validateScore(score: Score, label: string): void {
  if (!Number.isSafeInteger(score.home) || score.home < 0) {
    throw new Error(
      `${label}: le score home doit être un entier positif ou nul et fini.`
    );
  }

  if (!Number.isSafeInteger(score.away) || score.away < 0) {
    throw new Error(
      `${label}: le score away doit être un entier positif ou nul et fini.`
    );
  }
}

/**
 * Détermine l'issue d'un match.
 *  1 : victoire à domicile
 *  0 : match nul
 * -1 : victoire à l'extérieur
 */
function getOutcome(score: Score): number {
  return Math.sign(score.home - score.away);
}

/**
 * Calcule les points obtenus pour un pronostic.
 *
 * R1 : Score exact = 3 points.
 * R2 : Bonne issue sans score exact = 1 point.
 * R3 : Mauvaise issue = 0 point.
 *
 * @throws Error si un score est invalide.
 */
export function computePoints(
  prediction: Score,
  result: Score
): number {
  validateScore(prediction, 'Pronostic');
  validateScore(result, 'Résultat');

  // R1 : Score exact, y compris un match nul.
  if (
    prediction.home === result.home &&
    prediction.away === result.away
  ) {
    return 3;
  }

  // R2 : Bonne issue sans score exact.
  if (getOutcome(prediction) === getOutcome(result)) {
    return 1;
  }

  // R3 : Mauvaise issue.
  return 0;
}

/**
 * Valide et convertit une date en timestamp UTC.
 *
 * Accepte :
 * - Une instance Date valide.
 * - Une chaîne ISO-8601 avec fuseau horaire explicite.
 *
 * @throws Error si la date est invalide.
 */
function parseDate(
  value: Date | string,
  label: string
): number {
  if (value instanceof Date) {
    const timestamp = value.getTime();

    if (!Number.isFinite(timestamp)) {
      throw new Error(`${label}: instance Date invalide.`);
    }

    return timestamp;
  }

  if (typeof value !== 'string') {
    throw new Error(`${label}: type de date invalide.`);
  }

  // Format ISO-8601 avec fuseau horaire obligatoire.
  const isoRegex =
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-](?:0\d|1[0-4]):[0-5]\d)$/;

  if (!isoRegex.test(value)) {
    throw new Error(
      `${label}: la date doit respecter le format ISO-8601 avec fuseau horaire.`
    );
  }

  const timestamp = Date.parse(value);

  if (!Number.isFinite(timestamp)) {
    throw new Error(`${label}: date ISO-8601 invalide.`);
  }

  return timestamp;
}

/**
 * Vérifie si un pronostic peut être soumis.
 *
 * R4 : Le pronostic est accepté uniquement si
 * l'instant actuel est strictement antérieur au coup d'envoi.
 *
 * Les dates sont comparées en timestamps UTC,
 * indépendamment de leurs fuseaux horaires.
 *
 * @returns true si now < kickoff, false sinon.
 * @throws Error si une date est invalide.
 */
export function canSubmitPrediction(
  kickoff: Date | string,
  now: Date | string
): boolean {
  const kickoffTimestamp = parseDate(kickoff, 'Coup d’envoi');
  const nowTimestamp = parseDate(now, 'Date actuelle');

  return nowTimestamp < kickoffTimestamp;
}