import { intl, t } from '@discord/i18n';
import { Button, Field, Spinner } from 'discord-mana';
import { useAuthSessions } from '@/features/settings/pages/account/hooks/useAuthSessions';
import { useHasMfa } from '@/features/settings/pages/account/hooks/useMfa';
import { client } from '@/shared/lib/client';
import { DeviceGroup } from './DeviceGroup';
import { OldDevicesRow } from './DeviceRow';
import { SessionRow } from './SessionRow';

export const CurrentSession = () => {
  const { currentSession } = useAuthSessions();

  return currentSession ? (
    <DeviceGroup title={intl.string(t.AUTH_SESSIONS_CURRENT)}>
      <SessionRow session={currentSession} isCurrent />
    </DeviceGroup>
  ) : (
    <Spinner />
  );
};

export const OtherSessions = () => {
  const { otherSessions } = useAuthSessions();
  const hasMfa = useHasMfa();

  return (
    <DeviceGroup title={intl.string(t.AUTH_SESSIONS_OTHERS)}>
      {otherSessions.map((session) => (
        <SessionRow key={session.id_hash} session={session} />
      ))}

      {!hasMfa && <OldDevicesRow />}
    </DeviceGroup>
  );
};

export const LogOutSessions = () => {
  const { otherSessions } = useAuthSessions();
  const logOut = () => client.account.logOutSessions(otherSessions.map(({ id_hash: id }) => id));

  return (
    <Field
      label={intl.string(t.AUTH_SESSIONS_OTHERS_LOG_OUT_TITLE)}
      description={intl.string(t.AUTH_SESSIONS_OTHERS_LOG_OUT_DESCRIPTION)}
    >
      <Button
        text={intl.string(t.AUTH_SESSIONS_OTHERS_LOG_OUT_ACTION)}
        variant="critical-primary"
        size="sm"
        onClick={() => void logOut()}
      />
    </Field>
  );
};
