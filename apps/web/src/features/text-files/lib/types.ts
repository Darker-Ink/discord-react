/** How the text of a file is shown. */
export interface TextFileView {
  language: string;
  isWrapped: boolean;

  /** For markdown: with its formatting instead of as code. */
  isFormatted: boolean;
}
