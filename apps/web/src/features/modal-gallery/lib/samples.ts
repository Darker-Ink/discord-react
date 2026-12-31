export interface ModalSamples {
  title: string;

  /** Opens each modal with made up data. */
  modals: Record<string, () => unknown>;
}

export interface SampleGroup extends ModalSamples {
  /** The feature's folder. */
  id: string;
}

const files = import.meta.glob<ModalSamples>('/src/features/*/samples.{ts,tsx}', { import: 'samples' });

const loadGroup = async ([path, load]: [string, () => Promise<ModalSamples>]): Promise<SampleGroup> => ({
  id: path.split('/').at(-2)!,
  ...(await load()),
});

/** A group that fails to load is left out. */
export const loadSampleGroups = async () => {
  const results = await Promise.allSettled(Object.entries(files).map(loadGroup));

  return results
    .flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []))
    .toSorted((a, b) => a.title.localeCompare(b.title));
};
