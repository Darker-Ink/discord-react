import { escapeRegExp } from '@discord-react/core';
import { Fragment, useMemo } from 'react';
import styles from './PostTitle.module.css';

interface PostTitleProps {
  name: string;
  query: string;
}

/** The shortest word that is marked, or nearly every title would have one. */
const MIN_LENGTH = 3;

const getPattern = (query: string) => {
  const words = query.split(/[^\p{L}\p{N}]+/u).filter((word) => word.length >= MIN_LENGTH);

  return words.length > 0 ? new RegExp(`(${words.map(escapeRegExp).join('|')})`, 'giu') : null;
};

/** The name of a post, with the words that the user searched for marked. */
export const PostTitle = ({ name, query }: PostTitleProps) => {
  const pattern = useMemo(() => getPattern(query), [query]);

  if (!pattern) {
    return name;
  }

  // Every second part is a match, because the pattern is in a group.
  return name.split(pattern).map((part, index) =>
    index % 2 === 1 ? (
      <mark key={index} className={styles.match}>
        {part}
      </mark>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
};
