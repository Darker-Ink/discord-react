import { createContext, useContext } from 'react';
import type { Directory } from './nodes/directory';

/** All settings that can be opened right now, also when a search hides them. */
export const DirectoryContext = createContext<Directory>(new Map());

DirectoryContext.displayName = 'DirectoryContext';

export const useDirectory = () => useContext(DirectoryContext);
