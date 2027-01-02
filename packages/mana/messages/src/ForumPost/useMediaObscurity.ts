import { ObscureReason } from '../media/constants';
import { useMessageResolvers } from '../MessageComponents/resolvers';
import { useForumPostI18n } from './forumPostI18n';
import type { ForumPostMedia } from './types';

/** Why media in a post's card is blurred, or null, and what screen readers say instead of its description. */
export const useMediaObscurity = () => {
  const { getSensitiveReason } = useMessageResolvers();
  const i18n = useForumPostI18n();

  return ({ source, spoiler, alt }: ForumPostMedia) => {
    const sensitiveReason = source != null ? getSensitiveReason?.(source) : null;
    const reason = sensitiveReason ?? (spoiler ? ObscureReason.SPOILER : null);

    if (alt == null || reason == null) return { reason, alt };

    switch (reason) {
      case ObscureReason.SPOILER:
        return { reason, alt: i18n.SPOILER_HIDDEN };
      case ObscureReason.POTENTIAL_EXPLICIT_CONTENT:
        return { reason, alt: undefined };
      default:
        return { reason, alt: i18n.SENSITIVE_HIDDEN };
    }
  };
};
