import hogwartsSchool from '@/features/server-settings/pages/community/assets/servers/hogwarts-school.webp';
import learnLatin from '@/features/server-settings/pages/community/assets/servers/learn-latin.webp';
import leagueOfLegends from '@/features/server-settings/pages/community/assets/servers/league-of-legends.svg';
import pokemonGoParis from '@/features/server-settings/pages/community/assets/servers/pokemon-go-paris.webp';
import python from '@/features/server-settings/pages/community/assets/servers/python.webp';
import sneakerFans from '@/features/server-settings/pages/community/assets/servers/sneaker-fans.webp';

interface ExampleServer {
  name: string;
  icon: string;

  /** Its place on this side of the middle of the picture, in pixels. */
  side: 'left' | 'right';

  x: number;
  y: number;

  isFaded?: boolean;
}

/* eslint-disable text/no-hardcoded-text */
/** Communities on Discord. The names stay the same in every language. */
export const EXAMPLE_SERVERS: ExampleServer[] = [
  { name: 'Pokemon GO Paris', icon: pokemonGoParis, side: 'left', x: -230, y: -100 },
  { name: 'Python', icon: python, side: 'right', x: -180, y: -100, isFaded: true },
  { name: 'Learn Latin', icon: learnLatin, side: 'left', x: -280, y: -30, isFaded: true },
  { name: 'r/leagueoflegends', icon: leagueOfLegends, side: 'right', x: -320, y: -30 },
  { name: 'Sneaker Fans', icon: sneakerFans, side: 'left', x: -250, y: 40 },
  { name: 'Hogwarts School', icon: hogwartsSchool, side: 'right', x: -270, y: 40, isFaded: true },
];
