export interface Program {
  path: string;
  args: string[];
}

/** What the helper gets, as JSON. */
export interface HelperOptions {
  stateFile: string;

  /** The id of the process that's about to end. */
  closing: number;

  program: Program;

  /** When the program doesn't work. */
  fallback: Program;

  /** What's moved where, for an app that's always in the same place. */
  replace?: { place: string; next: string; old: string };
}
