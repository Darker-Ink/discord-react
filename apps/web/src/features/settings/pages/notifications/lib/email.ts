import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { button, category, toggle } from '@/features/settings/lib/nodes/define';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

const CATEGORIES = [
  {
    name: 'communication',
    title: t.USER_SETTINGS_EMAIL_CATEGORY_COMMUNICATION,
    description: t.USER_SETTINGS_EMAIL_CATEGORY_COMMUNICATION_SUBLABEL,
  },
  {
    name: 'social',
    title: t.USER_SETTINGS_EMAIL_CATEGORY_SOCIAL,
    description: t.USER_SETTINGS_EMAIL_CATEGORY_SOCIAL_SUBLABEL,
  },
  {
    name: 'updates_and_announcements',
    title: t.USER_SETTINGS_EMAIL_CATEGORY_UPDATES_AND_ANNOUNCEMENTS,
    description: t.USER_SETTINGS_EMAIL_CATEGORY_UPDATES_AND_ANNOUNCEMENTS_SUBLABEL,
  },
  {
    name: 'tips',
    title: t.USER_SETTINGS_EMAIL_CATEGORY_TIPS,
    description: t.USER_SETTINGS_EMAIL_CATEGORY_TIPS_SUBLABEL,
  },
  {
    name: 'recommendations_and_events',
    title: t.USER_SETTINGS_EMAIL_CATEGORY_RECOMMENDATIONS_AND_EVENTS,
    description: t.USER_SETTINGS_EMAIL_CATEGORY_RECOMMENDATIONS_AND_EVENTS_SUBLABEL,
  },
];

const save = async (changes: Record<string, boolean>) => {
  try {
    await client.account.updateEmailSettings(changes);
  } catch {
    showToast({ text: intl.string(t.SOMETHING_WENT_WRONG), variant: 'critical' });
  }
};

const kinds = CATEGORIES.map(({ name, ...texts }) =>
  toggle({
    key: `email_list_item_${name}`,
    ...texts,
    useValue: () => useClientStore('account', ({ emailSettings }) => emailSettings?.categories[name] ?? false),
    setValue: (isWanted) => void save({ [name]: isWanted }),
  }),
);

const unsubscribe = button({
  key: 'unsubscribe_from_all_marketing_emails',
  title: t.USER_SETTINGS_EMAIL_NOTIFICATIONS_UNSUB_MARKETING,
  useLabel: () => intl.string(t.UNSUBSCRIBE),
  useVariant: () => 'critical-secondary',

  useIsDisabled: () =>
    useClientStore('account', ({ emailSettings }) => {
      return CATEGORIES.every(({ name }) => !emailSettings?.categories[name]);
    }),

  onClick: () => save(Object.fromEntries(CATEGORIES.map(({ name }) => [name, false]))),
});

export const emailCategory = category({
  key: 'notifications_email_category',
  title: t.EMAIL,

  onShow: () => {
    if (!client.stores.account.getState().emailSettings?.initialized) {
      // Then everything stays off.
      client.account.loadEmailSettings().catch(() => undefined);
    }
  },

  items: [...kinds, unsubscribe],
});
