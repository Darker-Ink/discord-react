export interface ModalSamples {
  title: string;

  /** Opens each modal with made up data. */
  modals: Record<string, () => unknown>;
}

const files = import.meta.glob<ModalSamples>('/src/features/*/samples.{ts,tsx}', { eager: true, import: 'samples' });

export const sampleGroups = Object.values(files).toSorted((a, b) => a.title.localeCompare(b.title));

/** `Servers/Leave server` */
export const openSample = (path: string) => {
  const [title, name] = path.split('/');
  const group = sampleGroups.find((other) => other.title === title);

  group?.modals[name]?.();
};
