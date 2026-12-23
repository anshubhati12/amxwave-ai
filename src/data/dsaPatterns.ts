import { DSA_PATTERNS_PART_A } from './dsaPatternsA';
import { DSA_PATTERNS_PART_B } from './dsaPatternsB';
import type { DsaPattern } from '../types';

export const DSA_PATTERNS: DsaPattern[] = [
  ...DSA_PATTERNS_PART_A,
  ...DSA_PATTERNS_PART_B,
];

export const TOTAL_DSA_QUESTIONS = DSA_PATTERNS.reduce((acc, p) => acc + p.questions.length, 0);
