import { APIError, getDataRequestBlock, type DataRequestPart } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, formatDate } from 'discord-mana';
import { useEffect, useState } from 'react';
import { accountModals } from '@/features/account';
import { button } from '@/features/settings/lib/nodes/define';
import { openSettings } from '@/features/settings/lib/openSettings';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';

const DATA_REQUEST_ARTICLE = '360004027692';

/** Browsers can't wait longer. */
const LONGEST_TIMEOUT = 2 ** 31 - 1;

/** Why the user can't ask for it now, or null. */
const useBlock = () => {
  const [now, setNow] = useState(Date.now);
  const user = useClientStore('currentUser', (state) => state.user);
  const last = useClientStore('account', ({ dataRequest: { value } }) => value);
  const block = getDataRequestBlock(user, last, now);
  const end = block?.reason === 'too-early' ? block.until.getTime() : undefined;

  useEffect(() => {
    if (end === undefined) {
      return;
    }

    const timer = setTimeout(() => setNow(Date.now()), Math.min(end - Date.now(), LONGEST_TIMEOUT));

    return () => clearTimeout(timer);
  }, [end, now]);

  return block;
};

const useDescription = () => {
  const block = useBlock();

  switch (block?.reason) {
    case undefined:
      return intl.format(t.PRIVACY_AND_SAFETY_DATA_USAGE_HARVESTER_REQUEST_TITLE_SUBTITLE, {
        article: helpArticle(DATA_REQUEST_ARTICLE),
      });

    case 'staff':
      return intl.string(t.PRIVACY_AND_SAFETY_DATA_USAGE_HARVESTER_REQUEST_TITLE_SUBTITLE_DISABLED_STAFF);

    case 'unverified':
      return intl.format(t.PRIVACY_AND_SAFETY_DATA_USAGE_HARVESTER_REQUEST_TITLE_SUBTITLE_DISABLED_NOT_VERIFIED, {
        settingsLink: (text, key) => (
          <Clickable key={key} tag="a" onClick={() => openSettings('account_info_email_setting')}>
            {text}
          </Clickable>
        ),
      });

    case 'too-early':
      return intl.format(t.PRIVACY_AND_SAFETY_DATA_USAGE_HARVESTER_REQUEST_TITLE_SUBTITLE_DISABLED_RATE_LIMITED, {
        date: formatDate(block!.until, 'MMMM Do YYYY'),
      });
  }
};

const requestData = async (parts: DataRequestPart[]) => {
  try {
    await client.account.requestData(parts);
    await accountModals.dataRequestReceived.open();
  } catch (error) {
    await accountModals.dataRequestFailed.open({
      message: error instanceof APIError ? error.body.message : undefined,
    });
  }
};

/** The button loads from when the modal opens until Discord answered, or until it's closed. */
const askForData = () =>
  new Promise<void>((resolve) => {
    let isRequested = false;

    void accountModals.requestData.open(
      {
        onConfirm: (parts) => {
          isRequested = true;
          void requestData(parts).finally(resolve);
        },
      },
      { onCloseCallback: () => !isRequested && resolve() },
    );
  });

export const dataRequest = button({
  key: 'data_harvest_request_setting',
  title: t.PRIVACY_AND_SAFETY_DATA_USAGE_HARVESTER_REQUEST_TITLE,
  useDescription,
  useLabel: () => intl.string(t.DATA_PRIVACY_CONTROLS_REQUEST_DATA_DOWNLOAD),
  useVariant: () => 'secondary',
  useIsDisabled: () => useBlock() !== null,
  onShow: () => void client.account.loadDataRequest(),
  onClick: askForData,
});
