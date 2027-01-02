import type { Application } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ApplicationIntegrationType } from 'discord-api-types/v10';
import { CircleCheckIcon, CircleXIcon, Heading, Text } from 'discord-mana';
import { useState } from 'react';
import { describeScope, getListedScopes, pickJoke, Scope } from '@/features/apps/lib/scopes';
import { isParentApp } from '@/shared/lib/applications';
import styles from './ScopeList.module.css';

interface ScopeRowProps {
  text: string;
  error?: string;
  isAllowed?: boolean;
}

const ScopeRow = ({ text, error, isAllowed = true }: ScopeRowProps) => {
  const Icon = isAllowed ? CircleCheckIcon : CircleXIcon;
  const answer = intl.string(isAllowed ? t.OAUTH2_SCOPE_ALLOWED : t.OAUTH2_SCOPE_NOT_ALLOWED);

  return (
    <div className={styles.scope} role="group" aria-label={[`${answer}: ${text}`, error].filter(Boolean).join('. ')}>
      <Icon size="md" color="currentColor" className={isAllowed ? styles.icon : styles.jokeIcon} aria-hidden />

      <div className={styles.texts} aria-hidden>
        <Text variant="body-md/normal" color={isAllowed ? undefined : 'text-muted'}>
          {text}
        </Text>

        {error && (
          <Text variant="body-xs/normal" color="text-feedback-critical">
            {error}
          </Text>
        )}
      </div>
    </div>
  );
};

interface ScopeListProps {
  application: Application;
  scopes: string[];
  integrationType: ApplicationIntegrationType | undefined;

  /** By scope. */
  errors: Record<string, string>;

  /** For apps that everyone knows, whose name isn't put in quotes. */
  isTrusted?: boolean;
}

/** What the app will be able to do, and one thing that it won't. */
export const ScopeList = ({ application, scopes, integrationType, errors, isTrusted }: ScopeListProps) => {
  const [joke] = useState(pickJoke);
  const listedScopes = getListedScopes(scopes);

  if (listedScopes.length === 0) {
    return null;
  }

  const sendsMessages = integrationType === ApplicationIntegrationType.UserInstall && scopes.includes(Scope.Commands);

  return (
    <div className={styles.scopes}>
      <Heading variant="heading-xs/medium" color="text-default" className={styles.label}>
        {intl.format(isTrusted || isParentApp(application) ? t.OAUTH2_SCOPES_LABEL_TRUSTED_NAME : t.OAUTH2_SCOPES_LABEL, {
          application: application.name,
        })}
      </Heading>

      {listedScopes.flatMap((scope) =>
        describeScope(scope, scopes).map((text, index) => (
          <ScopeRow key={`${scope}-${index}`} text={text} error={index === 0 ? errors[scope] : undefined} />
        )),
      )}

      {sendsMessages && <ScopeRow text={intl.string(t.OAUTH2_SCOPE_BOT_DIRECT_MESSAGES)} />}
      <ScopeRow text={intl.string(joke)} isAllowed={false} />
    </div>
  );
};
