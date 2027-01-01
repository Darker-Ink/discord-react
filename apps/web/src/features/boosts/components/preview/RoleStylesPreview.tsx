import { getEnhancedColorStrings, getRoleColorStrings, useRoleGradient } from 'discord-mana';
import { useState } from 'react';
import cherryAvatar from '@/features/guilds/assets/people/roka.png';
import { GradientPicker } from '@/features/server-settings/pages/roles/components/display/GradientPicker';
import { GRADIENTS } from '@/features/server-settings/pages/roles/lib/roleStyles';
import { SampleBox } from './SampleBox';

const getRandomGradient = () => {
  const { colors } = GRADIENTS[Math.floor(Math.random() * GRADIENTS.length)];

  return { start: colors[0], end: colors[1] };
};

/** A name in a gradient, to try the colors. */
export const RoleStylesPreview = () => {
  const [{ start, end }, setColors] = useState(getRandomGradient);

  const { gradientStyle, gradientClassName } = useRoleGradient({
    colorStrings: getEnhancedColorStrings(
      ['ENHANCED_ROLE_COLORS'],
      getRoleColorStrings({
        color: start,
        colors: { primary_color: start, secondary_color: end, tertiary_color: null },
      }),
    ),

    roleStyle: 'username',
    includeConvenienceGlow: true,
    animateGradient: true,
  });

  return (
    <SampleBox avatar={cherryAvatar} name="Cherry" nameStyle={gradientStyle} nameClassName={gradientClassName}>
      <GradientPicker start={start} end={end} onChange={(first, second) => setColors({ start: first, end: second })} />
    </SampleBox>
  );
};
