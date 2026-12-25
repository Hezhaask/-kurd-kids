import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { GameProps } from './types'

type Mod = Record<string, ComponentType<GameProps>>
const from = (load: () => Promise<unknown>, name = 'default') =>
  lazy(async () => ({ default: ((await load()) as Mod)[name] }))

const older = () => import('./Older')
const steps = () => import('./Steps')
const quizzes = () => import('./quizzes')
const words = () => import('./WordGames')
const math = () => import('./MathGames')
const art = () => import('./Art')
const memory = () => import('./Memory')

/** Every id in data/games.ts has a playable component here; tests/catalogue.test.ts checks it. */
export const REGISTRY: Record<string, LazyExoticComponent<ComponentType<GameProps>>> = {
  quran: from(() => import('./Quran')),
  wudu: from(steps, 'Wudu'),
  salah: from(steps, 'Salah'),
  adhkar: from(() => import('./Adhkar')),
  seerah: from(() => import('./Seerah')),
  story: from(older, 'Story'),
  grammar: from(older, 'Grammar'),
  wordmath: from(older, 'WordMath'),

  dama: from(() => import('./Dama')),
  joraben: from(() => import('./Joraben')),
  marbles: from(() => import('./Marbles')),
  kmemory: from(memory, 'KurdishMemory'),
  wordguess: from(() => import('./WordGuess')),
  reflex: from(() => import('./Reflex')),

  memory: from(memory, 'Memory'),
  difference: from(() => import('./Difference')),
  pattern: from(quizzes, 'Pattern'),
  puzzle: from(() => import('./Puzzle')),
  shapes: from(quizzes, 'Shapes'),
  sequence: from(quizzes, 'Sequence'),
  sudoku: from(() => import('./Sudoku')),
  logic: from(quizzes, 'Logic'),

  letters: from(() => import('./Letters')),
  letterpic: from(quizzes, 'LetterPic'),
  missing: from(quizzes, 'Missing'),
  riddles: from(quizzes, 'Riddles'),
  meanings: from(words, 'Meanings'),
  arrange: from(words, 'Arrange'),
  vocab: from(quizzes, 'Vocab'),

  add: from(quizzes, 'Add'),
  sub: from(quizzes, 'Sub'),
  mul: from(quizzes, 'Mul'),
  div: from(quizzes, 'Div'),
  numbers: from(math, 'Numbers'),
  counting: from(quizzes, 'Counting'),
  challenge: from(math, 'Challenge'),

  animals: from(quizzes, 'Animals'),
  nature: from(quizzes, 'Nature'),
  geo: from(quizzes, 'Geo'),
  science: from(quizzes, 'Science'),
  colors: from(quizzes, 'Colors'),
  islam: from(quizzes, 'Islam'),

  coloring: from(art, 'Coloring'),
  draw: from(art, 'Draw'),
  mirror: from(art, 'Mirror'),
  kilim: from(art, 'Kilim'),
  character: from(art, 'Character'),
}
