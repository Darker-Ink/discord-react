import type { Program } from './types';

/** The programs that are connected now, by their connection. */
export const programs = new Map<string, Program>();

export const isConnected = (program: Program) => programs.get(program.id) === program;
