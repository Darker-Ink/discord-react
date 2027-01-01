import { getSnowflakeTime } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Avatar, AvatarSizes, Text } from 'discord-mana';
import { useEffect } from 'react';
import { loadAuthorizations, useAuthorizations } from '@/features/settings/lib/authorizations';
import type { ReportSubject } from '@/features/users/lib/report/reportSubject';
import { getAppIconURL } from '@/shared/lib/cdn';
import { getUserTag } from '@/shared/lib/names';
import styles from './ReportedApp.module.css';

interface ReportedAppProps {
  application: Extract<ReportSubject, { application: unknown }>['application'];
}

const ICON_SIZE = 40;

/** With the day when the user gave it access. */
export const ReportedApp = ({ application }: ReportedAppProps) => {
  const { authorizations } = useAuthorizations();
  const authorization = authorizations.find((known) => known.application.id === application.id);

  useEffect(() => void loadAuthorizations(), []);

  return (
    <div className={styles.app}>
      <Avatar size={AvatarSizes.SIZE_40} src={getAppIconURL(application, ICON_SIZE)} aria-hidden />

      <div>
        <Text variant="body-md/medium" color="text-strong">
          {application.name}
        </Text>

        {application.bot && (
          <Text variant="body-md/normal" color="text-default">
            {getUserTag(application.bot)}
          </Text>
        )}

        {authorization && (
          <Text variant="body-md/normal" color="text-default">
            {intl.formatToPlainString(t.REPORT_MODAL_APPLICATION_PREVIEW_AUTHORIZED_AT, {
              authorizedAt: getSnowflakeTime(authorization.id),
            })}
          </Text>
        )}
      </div>
    </div>
  );
};
