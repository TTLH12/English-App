import type { CEFRLevel, PlacementQuestion } from '../types';

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'p1',
    question: 'I usually drink coffee ___ the morning.',
    options: ['in', 'on', 'at', 'to'],
    correctIndex: 0,
    weight: 1,
  },
  {
    id: 'p2',
    question: 'My friend suggested ___ by train instead of driving.',
    options: ['go', 'to go', 'going', 'went'],
    correctIndex: 2,
    weight: 1,
  },
  {
    id: 'p3',
    question: 'Sorry for the ___. My bus got stuck in traffic.',
    options: ['delay', 'habit', 'window', 'price'],
    correctIndex: 0,
    weight: 1,
  },
  {
    id: 'p4',
    question: 'It is normal to feel ___ when starting something new.',
    options: ['overwhelm', 'overwhelming', 'overwhelmed', 'overwhelms'],
    correctIndex: 2,
    weight: 2,
  },
  {
    id: 'p5',
    question: 'Staying ___ beats studying for five hours once a month.',
    options: ['awkward', 'consistent', 'loud', 'tight'],
    correctIndex: 1,
    weight: 2,
  },
  {
    id: 'p6',
    question: 'We managed to ___ a slightly longer timeline with the client.',
    options: ['negotiate', 'notice', 'wait', 'grab'],
    correctIndex: 0,
    weight: 2,
  },
  {
    id: 'p7',
    question: 'Every design choice involves a ___ between speed and detail.',
    options: ['trade-off', 'commute', 'deadline', 'coffee'],
    correctIndex: 0,
    weight: 2,
  },
  {
    id: 'p8',
    question: 'Listening to natural talks helps you pick up on tone and ___.',
    options: ['nuance', 'order', 'trip', 'window'],
    correctIndex: 0,
    weight: 3,
  },
  {
    id: 'p9',
    question: 'Keeping data offline helps ___ network failures.',
    options: ['grab', 'mitigate', 'sleep', 'wait'],
    correctIndex: 1,
    weight: 3,
  },
  {
    id: 'p10',
    question: 'Motivation can be ___, so steady habits carry you further.',
    options: ['ephemeral', 'quiet', 'simple', 'affordable'],
    correctIndex: 0,
    weight: 3,
  },
];

export function scorePlacementTest(answers: Record<string, number>): CEFRLevel {
  let score = 0;
  let maxScore = 0;
  for (const q of PLACEMENT_QUESTIONS) {
    maxScore += q.weight;
    if (answers[q.id] === q.correctIndex) {
      score += q.weight;
    }
  }
  const ratio = maxScore > 0 ? score / maxScore : 0;
  if (ratio < 0.25) return 'A1';
  if (ratio < 0.42) return 'A2';
  if (ratio < 0.6) return 'B1';
  if (ratio < 0.78) return 'B2';
  if (ratio < 0.9) return 'C1';
  return 'C2';
}
