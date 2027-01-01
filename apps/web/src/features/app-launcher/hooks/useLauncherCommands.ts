import { getMessageLimit, type Channel } from '@discord/core';
import {
  BUILT_IN_SECTION,
  buildApplicationCommands,
  buildApplicationCommandSection,
  type APIApplicationCommand,
  type APIApplicationCommandApplication,
} from 'discord-mana';
import { useEffect, useMemo } from 'react';
import { getBuiltInApp } from '@/features/app-launcher/lib/builtInApp';
import type { FoundCommand } from '@/features/app-launcher/lib/types';
import { createBuiltInCommand, useUsableCommands } from '@/features/commands';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

/** Every command that the user can use in a channel, with its app. With an app's id also of one they don't have yet. */
export const useLauncherCommands = (channel: Channel, applicationId?: string) => {
  const { id } = channel;
  const { commands, applications, isLoading } = useUsableCommands(channel, { applicationId });
  const messageLimit = getMessageLimit(useCurrentUser());

  useEffect(() => {
    void client.commands.loadForChannel(id);
    client.settings.loadFrecency();
  }, [id]);

  const found = useMemo((): FoundCommand[] => {
    const builtInApp = getBuiltInApp();

    const byApp = new Map(
      applications.map((app) => {
        return [app.id, { app, section: buildApplicationCommandSection(app as APIApplicationCommandApplication) }];
      }),
    );

    const ofApps = buildApplicationCommands(commands as unknown as APIApplicationCommand[]).flatMap((command) => {
      const place = byApp.get(command.applicationId);

      return place ? [{ command, ...place }] : [];
    });

    const builtIn = client.commands.getBuiltIns(id).map((name) => ({
      command: createBuiltInCommand(name, messageLimit),
      app: builtInApp,
      section: BUILT_IN_SECTION,
    }));

    return [...ofApps, ...builtIn];
  }, [commands, applications, id, messageLimit]);

  return { commands: found, applications, isLoading };
};
