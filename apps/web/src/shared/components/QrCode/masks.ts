import type { QrModules } from './encodeQrCode';

/** Patterns that are laid over the content, so there are no big empty or full areas. */
export const MASKS: ((row: number, column: number) => boolean)[] = [
  (row, column) => (row + column) % 2 === 0,
  (row) => row % 2 === 0,
  (_, column) => column % 3 === 0,
  (row, column) => (row + column) % 3 === 0,
  (row, column) => (Math.floor(row / 2) + Math.floor(column / 3)) % 2 === 0,
  (row, column) => ((row * column) % 2) + ((row * column) % 3) === 0,
  (row, column) => (((row * column) % 2) + ((row * column) % 3)) % 2 === 0,
  (row, column) => (((row + column) % 2) + ((row * column) % 3)) % 2 === 0,
];

const toText = (line: boolean[]) => line.map((isDark) => (isDark ? '1' : '0')).join('');

const countMatches = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].length;

/** Long runs, and what looks like the squares in the corners. */
const getLinePenalty = (line: boolean[]) => {
  const text = toText(line);
  const runs = text.match(/0{5,}|1{5,}/g) ?? [];
  const finders = countMatches(text, /(?=10111010000|00001011101)/g);

  return runs.reduce((sum, run) => sum + run.length - 2, 0) + finders * 40;
};

const getSquarePenalty = (modules: QrModules) => {
  let squares = 0;

  for (let row = 1; row < modules.length; row += 1) {
    for (let column = 1; column < modules.length; column += 1) {
      const color = modules[row][column];

      if (
        color === modules[row - 1][column] &&
        color === modules[row][column - 1] &&
        color === modules[row - 1][column - 1]
      ) {
        squares += 1;
      }
    }
  }

  return squares * 3;
};

const getBalancePenalty = (modules: QrModules) => {
  const all = modules.flat();
  const share = all.filter(Boolean).length / all.length;

  return Math.floor(Math.abs(share * 100 - 50) / 5) * 10;
};

/** How hard the code would be to scan. */
export const getPenalty = (modules: QrModules) => {
  const columns = modules.map((_, column) => modules.map((row) => row[column]));
  const lines = [...modules, ...columns].reduce((sum, line) => sum + getLinePenalty(line), 0);

  return lines + getSquarePenalty(modules) + getBalancePenalty(modules);
};
