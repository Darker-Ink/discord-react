import './languages/all';
import { arboriumHighlighter } from './highlight';
import type { HighlightAnswer, HighlightRequest } from './highlightMessages';

const answer = async ({ id, language, code }: HighlightRequest): Promise<HighlightAnswer> => {
  const grammar = await arboriumHighlighter.loadGrammar(language);
  const html = grammar && code !== undefined ? await grammar.highlightToHtml(code) : null;

  return { id, isLoaded: grammar != null, html };
};

addEventListener('message', ({ data }: MessageEvent<HighlightRequest>) => {
  answer(data)
    .catch((): HighlightAnswer => ({ id: data.id, isLoaded: false, html: null }))
    .then((result) => postMessage(result));
});
