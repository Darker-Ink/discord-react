/** The emoji of a sticker or sound. Standard ones have no id. */
export interface RelatedEmoji {
  id: string | null;
  name: string;
  animated?: boolean;
}
