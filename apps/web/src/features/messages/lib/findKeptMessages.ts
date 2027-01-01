import { getMessageId } from './messageElements';

/** How many messages stay above and below the ones in view. As many as a request gives. */
const KEPT_COUNT = 50;

interface KeepOptions {
  channelId: string;

  /** The messages in view, from top to bottom. */
  elements: Element[];

  /** What stays is at least this high, so that the rest isn't put back right away. */
  minDistance: number;
}

const findLastKept = (channelId: string, start: Element, step: 'previous' | 'next', minDistance: number) => {
  const { top, bottom } = start.getBoundingClientRect();
  let keptId = getMessageId(channelId, start);
  let count = 0;

  const getNext = (element: Element) => {
    return step === 'previous' ? element.previousElementSibling : element.nextElementSibling;
  };

  for (let element = getNext(start); element; element = getNext(element)) {
    const id = getMessageId(channelId, element);

    if (id) {
      const box = element.getBoundingClientRect();
      const distance = step === 'previous' ? top - box.top : box.bottom - bottom;

      keptId = id;
      count += 1;

      if (count >= KEPT_COUNT && distance >= minDistance) {
        break;
      }
    }
  }

  return keptId;
};

/** The first and last message to keep when there are too many. What's in view always stays. */
export const findKeptMessages = ({ channelId, elements, minDistance }: KeepOptions) => {
  const first = elements.at(0);
  const last = elements.at(-1);

  return {
    firstId: first && findLastKept(channelId, first, 'previous', minDistance),
    lastId: last && findLastKept(channelId, last, 'next', minDistance),
  };
};
