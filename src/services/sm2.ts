import type { ReviewProgress, SRSRating } from '../types';

const DAY_MS = 24 * 60 * 60 * 1000;

export function createInitialReview(wordId: string): ReviewProgress {
  return {
    wordId,
    easeFactor: 2.5,
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: Date.now(),
    lastReviewedAt: 0,
    lapses: 0,
  };
}

/**
 * Lightweight SM-2 Spaced Repetition scheduler.
 * Gives predictable, calm review intervals tuned for daily mobile study.
 */
export function applySM2(
  current: ReviewProgress | undefined,
  wordId: string,
  rating: SRSRating
): ReviewProgress {
  const prev = current ?? createInitialReview(wordId);
  let { easeFactor, intervalDays, repetitions, lapses } = prev;
  const now = Date.now();

  if (rating === 'again') {
    repetitions = 0;
    intervalDays = 0;
    lapses += 1;
    easeFactor = Math.max(1.3, +(easeFactor - 0.2).toFixed(2));
    return {
      wordId,
      easeFactor,
      intervalDays: 0,
      repetitions,
      lapses,
      lastReviewedAt: now,
      nextReviewAt: now + 10 * 60 * 1000, // 10 minutes
    };
  }

  if (rating === 'hard') {
    repetitions = Math.max(1, repetitions);
    intervalDays = intervalDays <= 0 ? 1 : Math.max(1, Math.round(intervalDays * 1.2));
    easeFactor = Math.max(1.3, +(easeFactor - 0.15).toFixed(2));
  } else if (rating === 'good') {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 4;
    else intervalDays = Math.round(intervalDays * easeFactor);
    repetitions += 1;
  } else {
    // easy
    if (repetitions === 0) intervalDays = 4;
    else if (repetitions === 1) intervalDays = 8;
    else intervalDays = Math.round(intervalDays * easeFactor * 1.3);
    repetitions += 1;
    easeFactor = Math.min(3.0, +(easeFactor + 0.15).toFixed(2));
  }

  return {
    wordId,
    easeFactor,
    intervalDays,
    repetitions,
    lapses,
    lastReviewedAt: now,
    nextReviewAt: now + intervalDays * DAY_MS,
  };
}

export function formatIntervalLabel(
  current: ReviewProgress | undefined,
  wordId: string,
  rating: SRSRating
): string {
  const next = applySM2(current, wordId, rating);
  if (next.intervalDays === 0) return '10 phút';
  if (next.intervalDays === 1) return '1 ngày';
  if (next.intervalDays < 30) return `${next.intervalDays} ngày`;
  const months = Math.round(next.intervalDays / 30);
  return `${months} tháng`;
}

export function isDueForReview(progress: ReviewProgress | undefined): boolean {
  if (!progress) return true;
  return progress.nextReviewAt <= Date.now();
}

export function isWeakWord(progress: ReviewProgress | undefined): boolean {
  if (!progress) return false;
  return progress.lapses > 0 || progress.easeFactor < 2.2;
}
