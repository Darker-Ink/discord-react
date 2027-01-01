const STYLES = 'style, link[rel="stylesheet"]';

const copyStyle = (source: Element, target: Document) => {
  const copy = target.importNode(source, true);

  // The other document has no address of its own.
  if (source instanceof HTMLLinkElement) {
    copy.setAttribute('href', source.href);
  }

  return copy;
};

const waitForStyle = (style: Element) =>
  new Promise<void>((resolve) => {
    if (style.localName === 'link') {
      style.addEventListener('load', () => resolve());
      style.addEventListener('error', () => resolve());
    } else {
      resolve();
    }
  });

/**
 * Gives another document the styles of this one, and the ones that are added, changed or removed later: parts of the
 * app load theirs when they're needed, and the dev server changes them.
 */
export const copyStyles = (target: Document) => {
  const copies = new Map<Element, Element>();

  const update = () => {
    const sources = Array.from(document.head.querySelectorAll(STYLES));
    const added: Element[] = [];
    let previous: Element | null = null;

    for (const [source, copy] of copies) {
      if (!sources.includes(source)) {
        copy.remove();
        copies.delete(source);
      }
    }

    for (const source of sources) {
      let copy = copies.get(source);

      if (!copy) {
        copy = copyStyle(source, target);
        copies.set(source, copy);
        added.push(copy);
      } else if (copy.textContent !== source.textContent) {
        copy.textContent = source.textContent;
      }

      // The order decides which one wins.
      if (copy.previousElementSibling !== previous || !copy.isConnected) {
        target.head.insertBefore(copy, previous ? previous.nextSibling : target.head.firstChild);
      }

      previous = copy;
    }

    return added;
  };

  const observer = new MutationObserver(update);

  observer.observe(document.head, { childList: true, subtree: true, characterData: true });

  return {
    isReady: Promise.all(update().map(waitForStyle)),
    stop: () => observer.disconnect(),
  };
};
