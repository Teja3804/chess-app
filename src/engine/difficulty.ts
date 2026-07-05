import type { DifficultyConfig } from '../types';

export const DIFFICULTIES: DifficultyConfig[] = [
  {
    key: 'beginner',
    label: 'Beginner',
    description: '~600 Elo · plays quick, makes real mistakes',
    skillLevel: 0,
    limitStrength: true,
    elo: 600,
    moveTimeMs: 250,
  },
  {
    key: 'easy',
    label: 'Easy',
    description: '~900 Elo · casual club player',
    skillLevel: 3,
    limitStrength: true,
    elo: 900,
    moveTimeMs: 350,
  },
  {
    key: 'medium',
    label: 'Medium',
    description: '~1400 Elo · solid club player',
    skillLevel: 8,
    limitStrength: true,
    elo: 1400,
    moveTimeMs: 600,
  },
  {
    key: 'hard',
    label: 'Hard',
    description: '~1800 Elo · strong tactician',
    skillLevel: 14,
    limitStrength: true,
    elo: 1800,
    moveTimeMs: 1000,
  },
  {
    key: 'expert',
    label: 'Expert',
    description: 'Full strength Stockfish',
    skillLevel: 20,
    limitStrength: false,
    moveTimeMs: 1800,
  },
];

export function getDifficulty(key: string): DifficultyConfig {
  return DIFFICULTIES.find((d) => d.key === key) ?? DIFFICULTIES[2];
}
