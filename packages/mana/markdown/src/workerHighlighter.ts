import type { CodeHighlighter } from './highlight';
import type { HighlightAnswer, HighlightRequest } from './highlightMessages';

// A grammar takes 5 to 30 MB once it's loaded, and nothing but the end of its worker gives that back. Loading one again
// takes a moment, and colored code is cached.
const STOP_AFTER = 10_000;
const MAX_LANGUAGES = 5;

const waiting = new Map<number, (answer: HighlightAnswer) => void>();
const loaded = new Set<string>();

let worker: Worker | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let lastId = 0;

const stop = () => {
  worker?.terminate();
  worker = null;
  loaded.clear();

  for (const [id, resolve] of waiting) resolve({ id, isLoaded: false, html: null });

  waiting.clear();
};

const start = () => {
  const next = new Worker(new URL('./highlight.worker.ts', import.meta.url), {
    type: 'module',
    name: 'code-highlighting',
  });

  next.addEventListener('message', ({ data }: MessageEvent<HighlightAnswer>) => {
    waiting.get(data.id)?.(data);
    waiting.delete(data.id);

    if (waiting.size === 0) {
      timer = setTimeout(stop, loaded.size > MAX_LANGUAGES ? 0 : STOP_AFTER);
    }
  });

  next.addEventListener('error', stop);

  return next;
};

const ask = (request: Omit<HighlightRequest, 'id'>) => {
  const id = ++lastId;

  clearTimeout(timer);
  worker ??= start();
  loaded.add(request.language);

  return new Promise<HighlightAnswer>((resolve) => {
    waiting.set(id, resolve);
    worker?.postMessage({ id, ...request } satisfies HighlightRequest);
  });
};

/** Highlights every language that Discord does, outside of the page and without keeping the grammars. */
export const workerHighlighter: CodeHighlighter = {
  loadGrammar: async (language) => {
    const { isLoaded } = await ask({ language });

    return isLoaded ? { highlightToHtml: async (code) => (await ask({ language, code })).html } : null;
  },
};
