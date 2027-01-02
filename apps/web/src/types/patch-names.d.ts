declare module 'virtual:patch-names' {
  /** What plugins can patch: the names at the top level of each module, by its path. */
  const names: Record<string, string[]>;

  export default names;
}
