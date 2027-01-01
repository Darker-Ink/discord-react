/** Without what often gets copied along with a token: spaces, line breaks and the quotes around it. */
export const cleanToken = (text: string) => text.replace(/^[\s"'`]+|[\s"'`]+$/g, '');
