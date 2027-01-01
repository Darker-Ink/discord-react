/** Without code, only the language is loaded. */
export interface HighlightRequest {
  id: number;
  language: string;
  code?: string;
}

/** `html` is null when the language or the code can't be highlighted. */
export interface HighlightAnswer {
  id: number;
  isLoaded: boolean;
  html: string | null;
}
