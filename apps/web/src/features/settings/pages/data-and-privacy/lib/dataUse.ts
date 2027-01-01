import { Consent } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { accountModals } from '@/features/account';
import { category, info, toggle } from '@/features/settings/lib/nodes/define';
import { openSettings } from '@/features/settings/lib/openSettings';
import { accountSetting, inverted } from '@/features/settings/lib/values';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { helpArticle } from '@/shared/lib/helpArticle';
import { consentSetting, loadConsents } from './consents';
import { dataRequest } from './dataRequest';

const DATA_CONTROLS_ARTICLE = '360004109911';
const RECOMMENDATIONS_ARTICLE = '21865322754327';
const AD_DATA_ARTICLE = '22225542459415';

const activityOptOut = accountSetting('adActivityOptOut');

const disclaimer = info({
  key: 'data_usage_disclaimer_setting',
  title: t.DATA_PRIVACY_CONTROLS_BASIC_SERVICE_TITLE,

  useDescription: () =>
    intl.format(t.DATA_PRIVACY_CONTROLS_BASIC_SERVICE_DESCRIPTION, {
      onClickDisable: () => openSettings('account_disable_setting'),
      onClickDelete: () => openSettings('account_delete_setting'),
    }),
});

const usageStatistics = toggle({
  key: 'data_usage_statistics_setting',
  title: t.DATA_PRIVACY_CONTROLS_USAGE_STATISTICS_TITLE,

  useDescription: () =>
    intl.format(t.DATA_PRIVACY_CONTROLS_USAGE_STATISTICS_DESCRIPTION, {
      helpdeskArticle: helpArticle(DATA_CONTROLS_ARTICLE),
    }),

  ...consentSetting(Consent.UsageStatistics, accountModals.turnOffUsageData.open),
});

const personalization = toggle({
  key: 'data_usage_personalization_setting',
  title: t.DATA_PRIVACY_CONTROLS_PERSONALIZATION_TITLE,

  useDescription: () =>
    intl.format(t.DATA_PRIVACY_CONTROLS_PERSONALIZATION_DESCRIPTION, {
      helpdeskArticle: helpArticle(RECOMMENDATIONS_ARTICLE),
    }),

  ...consentSetting(Consent.Personalization, accountModals.turnOffPersonalization.open),
});

const adActivity = toggle({
  key: 'data_usage_quests_setting',
  title: t.USER_DROPS_SETTINGS_DROPS_OPTED_OUT_V2,
  description: t.DATA_PRIVACY_CONTROLS_QUESTS_DESCRIPTION,
  getSearchTerms: () => [intl.string(t.USER_DROPS_SETTINGS_DROPS_OPTED_OUT)],
  useIsDisabled: () => useClientStore('account', ({ adDataLocks }) => adDataLocks.activity),
  ...inverted(activityOptOut),
});

const adThirdPartyData = toggle({
  key: 'data_usage_quests_3p_setting',
  title: t.DATA_PRIVACY_CONTROLS_3P_DATA_OPTED_OUT,

  useDescription: () =>
    intl.format(t.DATA_PRIVACY_CONTROLS_3P_DATA_DESCRIPTION, { helpdeskArticle: helpArticle(AD_DATA_ARTICLE) }),

  useIsDisabled: () => {
    const isLocked = useClientStore('account', ({ adDataLocks }) => adDataLocks.thirdParty);
    const isOptedOut = activityOptOut.useValue();

    return isLocked || isOptedOut;
  },

  ...inverted(accountSetting('adThirdPartyDataOptOut')),
});

const clipVoiceRecording = toggle({
  key: 'clips_allow_voice_recording_setting',
  title: t.CLIPS_SETTINGS_OPT_OUT_OF_VOICE_RECORDING,
  description: t.CLIPS_ALLOW_VOICE_RECORDING_DESCRIPTION,
  ...accountSetting('allowClipVoiceRecording'),
});

export const dataUseCategory = category({
  key: 'data_usage_category',
  title: t.PRIVACY_AND_SAFETY_DATA_USAGE_CATEGORY_TITLE_REDESIGN,
  onShow: loadConsents,
  items: [disclaimer, usageStatistics, personalization, adActivity, adThirdPartyData, clipVoiceRecording, dataRequest],
});
