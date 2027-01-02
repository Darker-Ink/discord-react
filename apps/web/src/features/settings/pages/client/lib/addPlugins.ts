import { installPlugins, findUnchanged, readPluginFiles, type PluginSource } from '@/features/plugins';
import { defineModal } from '@/features/modals';
import { confirmInstall } from './pluginModals';

const resultModal = defineModal(async () => (await import('../components/InstallResultModal')).InstallResultModal);

/** Installs and updates all plugins that are in them, then says how it went. Asks before new code runs. */
export const addPlugins = async (sources: PluginSource[]) => {
  if (sources.length === 0) {
    return;
  }

  const { files, refused } = await readPluginFiles(sources);
  const { changed, unchanged } = await findUnchanged(files);

  const finish = async () => {
    void resultModal.open({ results: [...(await installPlugins(changed)), ...unchanged, ...refused] });
  };

  if (changed.length > 0) {
    // It closes first, or the result would show on top of it.
    void confirmInstall.open({ names: changed.map(({ name }) => name), onConfirm: () => void finish() });
  } else {
    void finish();
  }
};
