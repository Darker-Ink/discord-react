/** As a data URL, because the built app is only these two files. */
declare module '*?inline' {
  const url: string;

  export default url;
}

declare module '*?raw' {
  const text: string;

  export default text;
}
