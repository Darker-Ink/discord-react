import createModule, { type MainModule } from './wasm/libdave';

export type Dave = MainModule;

let loading: Promise<Dave> | null = null;

const load = async () => {
  const dave = await createModule();

  // It says something for every frame that arrives while keys change. What matters is reported to the session.
  dave.SetLogSeverity(dave.LoggingSeverity.LS_NONE);

  return dave;
};

/** Once for the page, and once for each worker. Tries again the next time if it fails. */
export const loadDave = () => {
  loading ??= load().catch((error: unknown) => {
    loading = null;

    throw error;
  });

  return loading;
};
