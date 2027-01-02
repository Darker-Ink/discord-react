import type { Application, CheckedRequirement } from '@discord/core';
import { ApplicationIntegrationType } from 'discord-api-types/v10';
import { useEffect, useState } from 'react';
import { openAuthorize } from '@/features/apps';
import { GAME_ACCOUNT } from '@/features/linked-roles/lib/requirementGroups';
import { messageModals } from '@/features/message-modals';
import { client } from '@/shared/lib/client';

/** How an account of a game gets linked. Without a way the user has to do it in the game. */
export const useGameAccount = (requirement: CheckedRequirement): (() => void) | undefined => {
  const { connection_type: type, application_id: appId, identity_auth_required_scopes: scopes } = requirement;
  const gameId = type === GAME_ACCOUNT ? appId : undefined;
  const [game, setGame] = useState<Application>();

  useEffect(() => {
    if (gameId) {
      client.applications.getMany([gameId]).then(
        ([application]) => setGame(application),
        () => undefined,
      );
    }
  }, [gameId]);

  if (!gameId) {
    return undefined;
  }

  const page = game?.connection_entrypoint_url;

  if (page) {
    return () => void messageModals.leaveDiscord.open({ url: page });
  }

  return requirement.identity_connected_account_type && scopes
    ? () => void openAuthorize({ clientId: gameId, scopes, integrationType: ApplicationIntegrationType.UserInstall })
    : undefined;
};
