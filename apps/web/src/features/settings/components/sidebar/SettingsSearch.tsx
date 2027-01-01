import { SearchBar } from 'discord-mana';
import { useWindowState } from '@/features/settings/hooks/useWindowState';
import { windowStore } from '@/features/settings/lib/navigation/windowStore';

const setQuery = (query: string) => windowStore.setState({ query });

export const SettingsSearch = () => {
  const query = useWindowState((state) => state.query);

  return <SearchBar size="md" query={query} onChange={setQuery} onClear={() => setQuery('')} />;
};
