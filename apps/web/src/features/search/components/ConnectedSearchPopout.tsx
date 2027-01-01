import type { Ref } from 'react';
import { useSearchRows, type SearchRowsOptions } from '@/features/search/hooks/useSearchRows';
import { SearchPopout, type SearchPopoutHandle } from './SearchPopout';

interface ConnectedSearchPopoutProps extends SearchRowsOptions {
  ref: Ref<SearchPopoutHandle>;
  id: string;
  onMark: (domId: string | undefined) => void;
}

export const ConnectedSearchPopout = ({ ref, id, onMark, ...options }: ConnectedSearchPopoutProps) => (
  <SearchPopout
    ref={ref}
    id={id}
    groups={useSearchRows(options)}
    marksFirst={options.mode.type === 'answer'}
    marksFirstKey={options.text}
    announcesCount={options.text !== ''}
    onMark={onMark}
  />
);
