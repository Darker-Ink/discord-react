import type { AuthorizeInfo } from '@discord/core';
import type { Ref } from 'react';
import type { Authorize } from '@/features/apps/hooks/useAuthorize';
import { Scope } from '@/features/apps/lib/scopes';
import { AgeRestricted } from './AgeRestricted';
import { AppFacts } from './AppFacts';
import { AppHeading } from './AppHeading';
import { GameFeatures } from './GameFeatures';
import { PermissionsStep } from './PermissionsStep';
import { ScopeList } from './ScopeList';
import { ServerField } from './ServerField';
import { WebhookField } from './WebhookField';
import styles from './AccessStep.module.css';

interface AccessStepProps {
  authorize: Authorize;
  info: AuthorizeInfo;

  /** For the end of what has to be read. */
  endRef: Ref<HTMLDivElement>;
}

/** What the app gets, and then what its bot may do in the server. */
export const AccessStep = ({ authorize, info, endRef }: AccessStepProps) => {
  const { step, scopes, scopeErrors, permissions, guildId, guild } = authorize;
  const { application } = info;
  const hasPermissionsStep = scopes.includes(Scope.Bot) && permissions !== 0n;

  return (
    <AgeRestricted isRestricted={authorize.isBlocked}>
      <div className={styles.step}>
        <AppHeading info={info} scopes={scopes} />

        <div className={styles.content}>
          {step === 'permissions' && guild ? (
            <PermissionsStep
              application={application}
              guild={guild}
              permissions={permissions}
              denied={authorize.deniedPermissions}
              onChange={authorize.setDeniedPermissions}
            />
          ) : (
            <>
              <GameFeatures application={application} scopes={scopes} />

              <ScopeList
                application={application}
                scopes={scopes}
                integrationType={authorize.integrationType}
                errors={scopeErrors}
              />

              {authorize.needsGuild && (
                <ServerField
                  guilds={info.guilds ?? []}
                  guildId={guildId}
                  error={scopeErrors[Scope.Bot] ?? scopeErrors[Scope.Commands]}
                  isDisabled={authorize.isGuildFixed}
                  onChange={authorize.setGuildId}
                />
              )}

              {authorize.needsWebhook && guildId && (
                <WebhookField
                  key={guildId}
                  guildId={guildId}
                  channelId={authorize.channelId}
                  error={scopeErrors[Scope.Webhook]}
                  onChange={authorize.setChannelId}
                />
              )}
            </>
          )}

          {(step === 'permissions' || !hasPermissionsStep) && (
            <AppFacts info={info} scopes={scopes} disclosures={authorize.disclosures} />
          )}

          <div ref={endRef} className={styles.end} />
        </div>
      </div>
    </AgeRestricted>
  );
};
