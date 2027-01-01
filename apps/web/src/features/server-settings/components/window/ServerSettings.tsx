import { Permissions, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useEffect, useLayoutEffect } from 'react';
import { useStore } from 'zustand';
import { closeLayer, SettingsLayer } from '@/features/settings';
import { OpenGuildContext } from '@/features/server-settings/hooks/useOpenGuild';
import { ViewedRolesBar } from '@/features/server-settings/components/viewed-roles/ViewedRolesBar';
import { useServerPages } from '@/features/server-settings/hooks/useServerPages';
import { goToPage } from '@/features/server-settings/lib/goToPage';
import type { ServerPageKey } from '@/features/server-settings/lib/pageList';
import { resetDrafts } from '@/features/server-settings/lib/pages';
import { serverSettingsStore } from '@/features/server-settings/lib/serverSettingsStore';
import { useGuild } from '@/shared/hooks/useEntities';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { client } from '@/shared/lib/client';

const ServerSettingsWindow = ({ guild }: { guild: Guild }) => {
  const page = useStore(serverSettingsStore, (state) => state.page);
  const groups = useServerPages(guild);
  const canOpen = groups.length > 0;
  const canManage = useGuildPermissions(guild.id).can(Permissions.ManageGuild);

  useLayoutEffect(resetDrafts, []);

  useEffect(() => {
    if (canManage) {
      // Its page in the list has a dot when it's not up to date.
      client.guildTemplates.loadForGuild(guild.id).catch(() => {});
    }
  }, [canManage, guild.id]);

  useEffect(() => {
    if (!canOpen) {
      closeLayer();
    }
  }, [canOpen]);

  return (
    <OpenGuildContext value={guild}>
      <SettingsLayer
        title={guild.name || intl.string(t.SERVER_SETTINGS)}
        groups={groups}
        page={page}
        onPageChange={(key) => goToPage(key as ServerPageKey)}
        onClose={closeLayer}
      />

      <ViewedRolesBar guildId={guild.id} isOverLayer />
    </OpenGuildContext>
  );
};

/** What `openServerSettings` opens. It closes when the server is gone. */
export const ServerSettings = () => {
  const guildId = useStore(serverSettingsStore, (state) => state.guildId);
  const guild = useGuild(guildId);

  useEffect(() => {
    if (!guild) {
      closeLayer();
    }
  }, [guild]);

  return guild && <ServerSettingsWindow guild={guild} />;
};
