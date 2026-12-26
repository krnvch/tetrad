'use strict';

/* Lesson plans: one lesson a day, seven exercises in a lesson.
   After the last plan they go round again, the content inside is fresh.

   How a lesson is built (docs/information-architecture.md, section 5):
   1 warm-up with numbers, 2 something to memorize, 3-5 the core, 6 recall or one more, 7 a calm ending with words.
   - A list is learned at the start and recalled at the end; other lessons have another memory exercise.
   - Two exercises of one section never stand side by side.
   - One mechanic at most is new in a lesson.
   - Nothing repeats two days in a row, except a list after a list. */
const LESSONS = [
  ['signs', 'list-learn', 'words', 'schulte', 'trace-shape', 'list-recall', 'proverb'],
  ['sums', 'story', 'odd', 'series', 'differences', 'mirror', 'read'],
  ['money', 'list-learn', 'maze', 'search', 'letters', 'list-recall', 'poem'],
  ['pyramid', 'matrix', 'gaps', 'sudoku4', 'trace-line', 'cubes', 'proverb'],
  ['clock', 'list-learn', 'dots', 'anagram', 'oddsign', 'list-recall', 'read'],
  ['sums', 'changed', 'words', 'pattern', 'mirror', 'trace-shape', 'poem'],
  ['signs', 'list-learn', 'cloze', 'mahjong', 'series', 'list-recall', 'proverb'],
  ['money', 'list-learn', 'odd', 'schulte', 'maze', 'list-recall', 'read'],
  ['pyramid', 'faces', 'gaps', 'letters', 'trace-line', 'oddsign', 'poem'],
  ['sums', 'list-learn', 'words', 'labels', 'mirror', 'list-recall', 'proverb'],
  ['clock', 'story', 'anagram', 'sudoku4', 'trace-shape', 'tiles', 'read'],
  ['signs', 'list-learn', 'order', 'odd', 'oddsign', 'list-recall', 'poem'],
  ['money', 'matrix', 'words', 'pattern', 'maze', 'symbols', 'proverb'],
  ['pyramid', 'list-learn', 'whom', 'mahjong', 'series', 'list-recall', 'read'],
  ['sums', 'list-learn', 'gaps', 'schulte', 'trace-line', 'list-recall', 'proverb'],
  ['clock', 'pairs', 'anagram', 'lifesize', 'mirror', 'letters', 'poem'],
  ['signs', 'list-learn', 'words', 'sunmoon', 'trace-shape', 'list-recall', 'read'],
  ['money', 'story', 'odd', 'sudoku4', 'maze', 'sumway', 'proverb'],
  ['pyramid', 'list-learn', 'domino', 'gaps', 'oddsign', 'list-recall', 'poem'],
  ['sums', 'matrix', 'anagram', 'rps', 'mirror', 'trace-line', 'read'],
  ['clock', 'list-learn', 'digits', 'mahjong', 'odd', 'list-recall', 'poem'],
];

// n counts lessons from the very first one: 0, 1, 2…
function lessonPlan(n) { return LESSONS[n % LESSONS.length]; }
