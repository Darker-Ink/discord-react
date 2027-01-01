import { getErrorMessage, isAdultGame } from '@discord/core';
import { ApplicationIntegrationType } from 'discord-api-types/v10';
import { useEffect, useMemo, useRef, useState } from 'react';
import { describeBadRequest, getScopeErrors } from '@/features/apps/lib/describeError';
import { getInstallParams, getInstallTypes } from '@/features/apps/lib/installTypes';
import { getRequestedScopes, Scope } from '@/features/apps/lib/scopes';
import type { AppRequest, AuthorizeResult } from '@/features/apps/lib/types';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { getOpenChannelId } from '@/shared/lib/routes';
import { useAppDetails, type AppDetails } from './useAppDetails';
import { useAuthorizeInfo } from './useAuthorizeInfo';

interface AuthorizeOptions {
  request: AppRequest;
  onAnswer: (result: AuthorizeResult) => void;
  onClose: () => void;
}

const NO_ERRORS: Record<string, string> = {};

/** Links that only say which app it is leave the rest to how the app is set up. */
const isOnlyApp = ({ scopes = [], integrationType, redirectUri }: AppRequest) => {
  return scopes.length === 0 && integrationType === undefined && !redirectUri;
};

/** What's asked for in the end. Null until that's known, and while the user has to pick where the app goes. */
const completeRequest = (request: AppRequest, details: AppDetails | null, pickedType: number | null) => {
  if (!details) {
    return null;
  }

  const { application } = details;
  const types = application ? getInstallTypes(application).map(({ type }) => type) : [];

  const type =
    pickedType ??
    (types.length > 1 ? null : (types[0] ?? request.integrationType ?? ApplicationIntegrationType.GuildInstall));

  if (type === null) {
    return null;
  }

  const params = application ? getInstallParams(application, type) : request;

  return {
    ...request,
    scopes: getRequestedScopes(params?.scopes ?? []),
    permissions: params?.permissions ?? '0',
    integrationType: type,
  } satisfies AppRequest;
};

/** Everything behind the window that gives an app access: what it asks for, what the user picks, and the answer. */
export const useAuthorize = ({ request, onAnswer, onClose }: AuthorizeOptions) => {
  const { details, error: detailsError } = useAppDetails(request.clientId, isOnlyApp(request));
  const [pickedType, setPickedType] = useState<number | null>(null);

  const fullRequest = useMemo(() => completeRequest(request, details, pickedType), [request, details, pickedType]);
  const requestError = fullRequest && describeBadRequest(fullRequest.scopes, BigInt(fullRequest.permissions));

  const { info, error: infoError } = useAuthorizeInfo(requestError ? null : fullRequest);

  const isForGuild = fullRequest?.integrationType === ApplicationIntegrationType.GuildInstall;
  const [guildId, setGuildId] = useState(request.guildId ?? null);
  const [channelId, setChannelId] = useState(request.channelId ?? null);
  const [deniedPermissions, setDeniedPermissions] = useState(0n);

  const guild = isForGuild ? info?.guilds?.find(({ id }) => id === guildId) : undefined;

  const [step, setStep] = useState<'scopes' | 'permissions'>('scopes');
  const [isPending, setIsPending] = useState(false);
  const [answerError, setAnswerError] = useState<string | null>(null);
  const [scopeErrors, setScopeErrors] = useState(NO_ERRORS);

  const isTooYoung = useClientStore('currentUser', ({ user }) => user?.nsfw_allowed === false);
  const isBlocked = isTooYoung && [info?.application, details?.application].some((app) => app && isAdultGame(app));

  const answer = async (isAllowed: boolean, { isCanceled = false } = {}) => {
    if (!fullRequest || !info || !details) {
      return;
    }

    const requested = BigInt(fullRequest.permissions);
    const missing = step === 'permissions' && guild ? ~BigInt(guild.permissions) : 0n;

    setIsPending(true);

    try {
      const location = await client.applications.authorize(fullRequest, {
        isAllowed,
        guildId: (isForGuild && guildId) || undefined,
        channelId: (isForGuild && channelId) || undefined,
        permissions: String(requested & ~(deniedPermissions | missing)),
        openChannel: client.stores.channels.getState().channels[getOpenChannelId() ?? ''],
      });

      if (isAllowed) {
        await client.applications.acceptDisclosures(fullRequest.clientId, details.disclosures);
      }

      onAnswer({ location, application: info.application, guild, isCanceled });
      onClose();
    } catch (error) {
      const errors = getScopeErrors(error);

      setScopeErrors(errors ?? NO_ERRORS);
      setAnswerError(errors ? null : getErrorMessage(error));
      setStep('scopes');
      setIsPending(false);
    }
  };

  const isSkipped = request.prompt === 'none' && info?.authorized && !details?.hasNewDisclosures && !isBlocked;
  const wasSkipped = useRef(false);

  useEffect(() => {
    if (isSkipped && !wasSkipped.current) {
      wasSkipped.current = true;
      void answer(true);
    }
  });

  const pickGuild = (id: string | null) => {
    setGuildId(id);
    setChannelId(null);
  };

  const scopes = fullRequest?.scopes ?? [];
  const permissions = BigInt(fullRequest?.permissions ?? 0);
  const needsWebhook = isForGuild && scopes.includes(Scope.Webhook);
  const needsGuild = needsWebhook || (isForGuild && (scopes.includes(Scope.Bot) || scopes.includes(Scope.Commands)));

  return {
    application: details?.application ?? null,
    disclosures: details?.disclosures ?? [],
    info,
    error: detailsError ?? requestError ?? infoError ?? answerError,
    scopes,
    scopeErrors,
    permissions,

    /** The user says what the bot may do after the scopes. */
    hasPermissionsStep: scopes.includes(Scope.Bot) && permissions !== 0n,

    integrationType: fullRequest?.integrationType,

    /** The app can be added in more than one way, and the user hasn't said how. */
    isPickingType: details !== null && fullRequest === null,

    pickType: setPickedType,

    canPickType: pickedType !== null,
    step,
    setStep,

    needsGuild,
    guild,
    guildId,
    pickGuild,
    isGuildFixed: Boolean(guildId) && request.isGuildFixed === true,

    needsWebhook,
    channelId,
    pickChannel: setChannelId,

    deniedPermissions,
    setDeniedPermissions,

    isBlocked,
    isPending,
    answer,
  };
};

export type Authorize = ReturnType<typeof useAuthorize>;
