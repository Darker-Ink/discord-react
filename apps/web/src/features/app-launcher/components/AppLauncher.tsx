import type { Channel } from '@discord/core';
import { Slide, Slides } from 'discord-mana';
import { useMemo, useState } from 'react';
import { LauncherContext, type Launcher } from '@/features/app-launcher/lib/launcherContext';
import type { LauncherView } from '@/features/app-launcher/lib/types';
import styles from './AppLauncher.module.css';
import { AppDetails } from './AppDetails';
import { AppList } from './AppList';
import { LauncherHome } from './LauncherHome';

const WIDTH = 500;
const HOME: LauncherView = { name: 'home' };

interface AppLauncherProps extends Pick<Launcher, 'close' | 'pick'> {
  channel: Channel;
}

/** What the Apps button over the message input opens: apps, their commands, and a search for both. */
export const AppLauncher = ({ channel, close, pick }: AppLauncherProps) => {
  const [history, setHistory] = useState<LauncherView[]>([HOME]);

  // What was left stays there while it moves out.
  const [lastViews, setLastViews] = useState<Partial<Record<LauncherView['name'], LauncherView>>>({});

  const launcher = useMemo((): Launcher => {
    const show = (view: LauncherView) => {
      setLastViews((views) => ({ ...views, [view.name]: view }));
      setHistory((views) => [...views, view]);
    };

    return {
      channel,
      show,
      showApp: (app) => show({ name: 'app', app }),
      goBack: () => setHistory((views) => (views.length > 1 ? views.slice(0, -1) : views)),
      close,

      pick: (command, section) => {
        close();
        pick(command, section);
      },
    };
  }, [channel, close, pick]);

  const { list, app } = lastViews;

  return (
    <LauncherContext value={launcher}>
      <div className={styles.launcher}>
        <Slides activeSlide={history.at(-1)!.name} width={WIDTH}>
          <Slide id="home">
            <div className={styles.view}>
              <LauncherHome />
            </div>
          </Slide>

          <Slide id="list">
            <div className={styles.view}>
              {list?.name === 'list' && <AppList title={list.title} apps={list.apps} />}
            </div>
          </Slide>

          <Slide id="app">
            <div className={styles.view}>{app?.name === 'app' && <AppDetails key={app.app.id} app={app.app} />}</div>
          </Slide>
        </Slides>
      </div>
    </LauncherContext>
  );
};
