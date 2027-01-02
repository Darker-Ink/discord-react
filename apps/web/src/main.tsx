import '@/dev/quietReact';
import { preparePlugins, reloadAfterCrash } from '@/features/plugins';

// Plugins can change all of the app's code, so none of it runs before them.
await preparePlugins();
await import('@/app/start').catch(reloadAfterCrash);
