/** Everything that markdown files can have. */
export { default as sampleMarkdown } from './assets/sample.md?raw';

export const sampleJson = JSON.stringify(
  Object.fromEntries(Array.from({ length: 40 }, (_, index) => [`soup${index}`, { minutes: index * 5, good: true }])),
  null,
  2,
);
