import clsx from 'clsx';
import { HiddenVisually } from '../HiddenVisually';
import { SearchBar, type SearchBarProps } from '../SearchBar';
import { usePermissionsI18n } from './permissionsI18n';
import type { PermissionsFormType } from './types';
import channelStyles from './ChannelPermissions.module.css';
import roleStyles from './RolePermissions.module.css';

export interface PermissionsSearchProps extends Omit<SearchBarProps, 'query' | 'onChange'> {
  query: string;
  onChange: (query: string) => void;
  /** How many permissions match, announced to screen readers while there's a query. */
  resultCount?: number;
  /** The role page and the channel page space the search bar differently. */
  type?: PermissionsFormType;
  className?: string;
}

/** The "Search permissions" bar above a permission list. */
export const PermissionsSearch = ({
  query,
  onChange,
  onClear = () => onChange(''),
  resultCount,
  type = 'role',
  placeholder: placeholderProp,
  'aria-label': ariaLabel,
  className,
  ...props
}: PermissionsSearchProps) => {
  const i18n = usePermissionsI18n();
  const placeholder = placeholderProp ?? i18n.ROLE_PERMISSIONS_SEARCH_PLACEHOLDER;
  return (
    <>
      <div
        className={clsx(type === 'overwrite' ? channelStyles.permissionSearch : roleStyles.searchContainer, className)}
      >
        <SearchBar
          {...props}
          query={query}
          onChange={onChange}
          onClear={onClear}
          placeholder={placeholder}
          aria-label={ariaLabel ?? placeholder}
        />
      </div>
      {resultCount != null && (
        <HiddenVisually aria-live="polite" role="status">
          {query.trimStart() !== '' ? i18n.ROLE_PERMISSIONS_SEARCH_RESULTS_COUNT(resultCount) : ''}
        </HiddenVisually>
      )}
    </>
  );
};

PermissionsSearch.displayName = 'PermissionsSearch';
