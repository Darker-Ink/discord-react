import { useWindowWidth } from '@/shared/hooks/useWindowSize';

/** In pixels. Discord shows no profile next to a DM in a smaller window. */
const MIN_WIDTH = 1132;

export const useHasProfileRoom = () => useWindowWidth() >= MIN_WIDTH;
