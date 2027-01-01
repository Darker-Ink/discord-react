/** Cuts a circle out of a picture. Gives its address back when it can't be loaded or read. */
export const roundImage = async (url: string) => {
  const image = new Image();
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');

  image.crossOrigin = 'anonymous';
  image.src = url;

  try {
    await image.decode();

    const size = Math.min(image.width, image.height);

    canvas.width = size;
    canvas.height = size;
    context?.arc(size / 2, size / 2, size / 2, 0, 2 * Math.PI);
    context?.clip();
    context?.drawImage(image, 0, 0, size, size, 0, 0, size, size);

    return canvas.toDataURL();
  } catch {
    return url;
  }
};
