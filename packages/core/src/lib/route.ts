export type Path = `/${string}`;

/** Discord wants the @ of `@me` as it is. */
const encode = (value: string | number) => encodeURIComponent(value).replaceAll('%40', '@');

/** A template for paths that keeps ids, codes and names from changing where they go. */
export const route = (parts: TemplateStringsArray, ...values: (string | number)[]) => {
  return String.raw({ raw: parts }, ...values.map(encode)) as Path;
};
