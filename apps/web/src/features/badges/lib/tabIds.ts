import type { Badge } from '@discord/core';

export const BADGE_PANEL_ID = 'badge-details';

export const getBadgeTabId = ({ badge_id: id }: Badge) => `badge-tab-${id}`;
