import { useStreamerModeNotice } from '@/features/settings/hooks/useStreamerModeNotice';
import { intl, t } from '@discord/i18n';
import { TrailingText } from '@/features/settings/components/common/TrailingText';
import { CurrentSession, LogOutSessions, OtherSessions } from '@/features/settings/pages/account/components/Sessions';
import { useAuthSessions } from '@/features/settings/pages/account/hooks/useAuthSessions';
import { useHasMfa } from '@/features/settings/pages/account/hooks/useMfa';
import { category, custom, nestedPage, page } from '@/features/settings/lib/nodes/define';
import { client } from '@/shared/lib/client';

const loadSessions = () => void client.account.loadSessions();

const getLogOutTerms = () => [intl.string(t.AUTH_SESSIONS_OTHERS_LOG_OUT_TITLE)];

const useHasOtherSessions = () => useAuthSessions().otherSessions.length > 0;

const sessions = category({
  key: 'sessions_category',
  title: t.USER_SETTINGS_SESSIONS_TITLE,
  description: t.USER_SETTINGS_SESSIONS_DESCRIPTION,
  onShow: loadSessions,

  getSearchTerms: () =>
    [t.AUTH_SESSIONS, t.AUTH_SESSIONS_CURRENT, t.AUTH_SESSIONS_OTHERS, t.SESSIONS].map((term) => intl.string(term)),

  items: [
    custom({ key: 'sessions_current_session_setting', Component: CurrentSession }),

    custom({
      key: 'sessions_other_sessions_setting',
      getSearchTerms: getLogOutTerms,

      useIsShown: () => {
        const hasOthers = useHasOtherSessions();

        return !useHasMfa() || hasOthers;
      },

      Component: OtherSessions,
    }),

    custom({
      key: 'sessions_logout_all_sessions_setting',
      getSearchTerms: getLogOutTerms,
      useIsShown: useHasOtherSessions,
      Component: LogOutSessions,
    }),
  ],
});

const SessionCount = () => {
  const { currentSession, otherSessions } = useAuthSessions();
  const count = otherSessions.length + (currentSession ? 1 : 0);

  return (
    <TrailingText>
      {count > 0
        ? intl.formatToPlainString(t.AUTH_SESSIONS_DEVICE_COUNT, { count })
        : intl.string(t.DEFAULT_INPUT_PLACEHOLDER)}
    </TrailingText>
  );
};

export const sessionsPage = nestedPage({
  key: 'account_sessions_nested_panel',
  onShow: loadSessions,
  useTrailing: () => <SessionCount />,

  page: page({
    key: 'sessions_panel',
    title: t.USER_SETTINGS_SESSIONS_TITLE,
    useReplacement: useStreamerModeNotice,
    items: [sessions],
  }),
});
