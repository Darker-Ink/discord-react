import type { ListItem } from './listItems';

export type Density = 'compact' | 'default' | 'cozy';

/** In pixels, what the design tokens are at each density. The list only draws what's visible, so it needs them. */
const SIZES = {
  compact: { row: 30, category: 32, gap: 8, divider: 10, voiceUsersEnd: 6, voiceSummary: 34 },
  default: { row: 34, category: 40, gap: 12, divider: 12, voiceUsersEnd: 8, voiceSummary: 34 },
  cozy: { row: 38, category: 40, gap: 12, divider: 16, voiceUsersEnd: 10, voiceSummary: 42 },
};

const SUBTITLE_HEIGHT = 16;
const TASK_PROGRESS_HEIGHT = 55;
const BOOST_GOAL_HEIGHT = 57;
const BOOST_GOAL_MARGIN = 12;
const VOICE_USER_HEIGHT = 32;
const VOICE_TOGGLE_HEIGHT = 44;

export const getItemHeight = (item: ListItem, density: Density) => {
  const sizes = SIZES[density];

  if (item.type === 'voiceUsers') {
    const rowCount = item.isCompact ? 1 : item.states.length + (item.audienceCount > 0 ? 1 : 0);

    return VOICE_USER_HEIGHT * rowCount + sizes.voiceUsersEnd;
  }

  if (item.type === 'channel' && item.subtitle) {
    return sizes.row + SUBTITLE_HEIGHT;
  }

  if (item.type === 'channel' || item.type === 'thread' || item.type === 'shortcut') {
    return sizes.row;
  }

  if (item.type === 'taskProgress') {
    return TASK_PROGRESS_HEIGHT;
  }

  if (item.type === 'boostGoal') {
    return BOOST_GOAL_HEIGHT + (item.hasShortcuts ? BOOST_GOAL_MARGIN : 0);
  }

  if (item.type === 'title') {
    return sizes.category;
  }

  if (item.type === 'voiceToggle') {
    return VOICE_TOGGLE_HEIGHT;
  }

  return sizes[item.type];
};

/** Below everything else in the list. */
const END_PADDING = 16;

/** Who can add channels gets a free row at the end, so there's a place to right click. */
export const getBottomPadding = (density: Density, canManageChannels: boolean) =>
  END_PADDING + SIZES[density].gap + (canManageChannels ? SIZES[density].row : 0);
