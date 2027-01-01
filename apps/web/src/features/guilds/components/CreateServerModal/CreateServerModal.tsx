import { useState } from 'react';
import { ModalRoot, Slide, Slides, type ModalRenderProps } from 'discord-mana';
import type { AcceptedInvite } from '@discord-react/core';
import type { APIGuild } from 'discord-api-types/v10';
import type { ServerTemplate } from '@/features/guilds/lib/serverTemplates';
import { openServer } from '@/shared/lib/openServer';
import { CustomizeSlide } from './CustomizeSlide';
import { JoinSlide } from './JoinSlide';
import { TemplateSlide } from './TemplateSlide';

const MODAL_WIDTH = 442;

type SlideId = 'template' | 'customize' | 'join';

interface CreateServerModalProps extends ModalRenderProps {
  /** The current user's name, for the suggested server name. */
  username: string;

  initialSlide?: 'template' | 'join';
  onDiscover?: () => void;
}

/** Create a server, or join one with an invite. */
export const CreateServerModal = ({
  username,
  initialSlide = 'template',
  onDiscover,
  transitionState,
  onClose,
}: CreateServerModalProps) => {
  const [slide, setSlide] = useState<SlideId>(initialSlide);
  const [readySlide, setReadySlide] = useState<string>();
  const [template, setTemplate] = useState<ServerTemplate>();

  const chooseTemplate = (chosen: ServerTemplate) => {
    setTemplate(chosen);
    setSlide('customize');
  };

  const goBack = () => setSlide('template');

  const handleCreated = (guild: APIGuild | undefined) => {
    if (guild) {
      void openServer(guild.id);
    }

    onClose();
  };

  const handleJoined = ({ guild, channel }: AcceptedInvite) => {
    onClose();

    if (guild) {
      void openServer(guild.id, channel?.id);
    }
  };

  return (
    <ModalRoot transitionState={transitionState} fullscreenOnMobile={false}>
      <Slides activeSlide={slide} width={MODAL_WIDTH} onSlideReady={setReadySlide}>
        <Slide id="template">
          <TemplateSlide onChoose={chooseTemplate} onJoin={() => setSlide('join')} onClose={onClose} />
        </Slide>

        <Slide id="customize">
          {template && (
            <CustomizeSlide
              template={template}
              username={username}
              isReady={readySlide === 'customize'}
              onCreated={handleCreated}
              onBack={goBack}
              onClose={onClose}
            />
          )}
        </Slide>

        <Slide id="join">
          <JoinSlide
            isReady={readySlide === 'join'}
            onJoined={handleJoined}
            onDiscover={onDiscover}
            onBack={goBack}
            onClose={onClose}
          />
        </Slide>
      </Slides>
    </ModalRoot>
  );
};
