/**
 * Something that failed here, without an answer from Discord. Its message is only for developers, because the core
 * knows no languages. The app has a text for each code.
 */
export class ClientError extends Error {
  override name = 'ClientError';

  /** The one that Discord has for it, or 0. */
  readonly code: number;

  constructor(message: string, code = 0) {
    super(message);

    this.code = code;
  }
}
