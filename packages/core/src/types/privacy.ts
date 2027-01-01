/** What the user lets Discord do with their data, by name. See `Consent`. */
export type Consents = Record<string, { consented: boolean }>;

export interface EmailSettings {
  initialized: boolean;

  /** Which kinds of mails the user wants. */
  categories: Record<string, boolean>;
}
