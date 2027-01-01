import { useEffect } from 'react';
import { addPageTitle, type PageTitle } from '@/shared/lib/pageTitle';

/** Puts the page in the title of the tab for as long as it's shown. */
export const usePageTitle = ({ location, subsection }: PageTitle) => {
  useEffect(() => addPageTitle({ location, subsection }), [location, subsection]);
};
