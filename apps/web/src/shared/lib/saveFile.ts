/** Downloads something that was made here. */
export const saveFile = (file: Blob, name: string) => {
  const url = URL.createObjectURL(file);

  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  URL.revokeObjectURL(url);
};
