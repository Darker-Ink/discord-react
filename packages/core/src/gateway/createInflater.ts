import { Unzlib } from 'fflate';

const FLUSH_MARKER = [0x00, 0x00, 0xff, 0xff];

const isComplete = (chunk: Uint8Array) => FLUSH_MARKER.every((byte, index) => chunk.at(index - 4) === byte);

/** All messages of a connection are one zlib stream, so every connection needs its own. */
export const createInflater = () => {
  let decoder = new TextDecoder();
  let text = '';

  const stream = new Unzlib((chunk) => {
    text += decoder.decode(chunk, { stream: true });
  });

  /** Returns the text once a message is complete, and null before that. */
  return (data: ArrayBuffer) => {
    const chunk = new Uint8Array(data);

    stream.push(chunk);

    if (!isComplete(chunk)) {
      return null;
    }

    const message = text;

    text = '';
    decoder = new TextDecoder();

    return message;
  };
};
