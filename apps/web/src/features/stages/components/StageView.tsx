import type { Channel } from '@discord/core';
import { ThemeProvider, ThemeTypes, useElementSize } from 'discord-mana';
import { useEffect, useState, type ReactNode } from 'react';
import {
  CallFrame,
  CallVolumeButton,
  FullScreenButton,
  PopoutButtons,
  PoppedOutMessage,
  useCall,
  useCallShown,
  useIdle,
  useIsElsewhere,
  useTileMenu,
} from '@/features/call';
import { useStage } from '@/features/stages/hooks/useStage';
import { useStageStart } from '@/features/stages/hooks/useStageStart';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { joinVoice } from '@/features/voice';
import { useFullScreen } from '@/shared/hooks/useFullScreen';
import { StageControls } from './StageControls';
import { StageHeader } from './StageHeader';
import { StageLobby } from './StageLobby';
import { StagePeople } from './StagePeople';
import { StageStartScreen } from './StageStartScreen';
import styles from './StageView.module.css';

interface StageViewProps {
  channel: Channel;

  /** Missing while the requests are open. */
  onOpenRequests?: () => void;

  /** Over everything. */
  overlay: ReactNode;
}

/** A stage with its header and buttons. */
export const StageView = ({ channel, onOpenRequests, overlay }: StageViewProps) => {
  const { ref, width = 0 } = useElementSize();
  const stage = useStage(channel);
  const start = useStageStart(channel);
  const idle = useIdle();
  const [isScrolled, setScrolled] = useState(false);
  const { openTileMenu, tileMenu } = useTileMenu(channel, idle.hold);
  const { participants, focusedId } = useCall(channel.id);
  const ownId = useCurrentUser()?.id;
  const isInStage = stage.ownState !== null;
  const isPoppedOut = useIsElsewhere(channel.id);

  const focused = participants.find((participant) => participant.id === focusedId && participant.kind !== 'activity');
  const hasVolume = focused && focused.kind !== 'activity' && focused.userId !== ownId;

  const { leaveFullScreen } = useFullScreen();

  useEffect(() => leaveFullScreen, [leaveFullScreen]);

  useCallShown(channel.id, !isPoppedOut);

  const continueWithoutStart = () => {
    start.skip();
    void joinVoice(channel);
  };

  const renderContent = () => {
    if (isPoppedOut) {
      return <PoppedOutMessage width={width} />;
    }

    if (start.isShown) {
      return <StageStartScreen channel={channel} onContinue={continueWithoutStart} />;
    }

    return isInStage ? (
      <StagePeople channel={channel} stage={stage} width={width} onMenu={openTileMenu} onScrolledChange={setScrolled} />
    ) : (
      <StageLobby channel={channel} />
    );
  };

  return (
    <ThemeProvider theme={ThemeTypes.DARK}>
      {(themeClass) => (
        <div ref={ref} className={`${themeClass} ${styles.view}`}>
          <CallFrame
            channelId={channel.id}
            idle={idle}
            isAlwaysShown={!isInStage}
            hasShade={isInStage}
            hasUpperShade={isInStage && isScrolled && !start.isShown}
            header={<StageHeader channel={channel} stage={stage} onOpenRequests={onOpenRequests} />}
            bottomCenter={isInStage && <StageControls channel={channel} stage={stage} isStarting={start.isShown} />}
            bottomEnd={
              isInStage && (
                <>
                  {hasVolume && <CallVolumeButton participant={focused} />}
                  <PopoutButtons channel={channel} />
                  {!isPoppedOut && <FullScreenButton />}
                </>
              )
            }
            overlay={overlay}
          >
            {renderContent()}
          </CallFrame>

          {tileMenu}
        </div>
      )}
    </ThemeProvider>
  );
};
