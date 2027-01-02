import type { StudentHubInfo } from '@discord/core';
import type { ModalRenderProps } from 'discord-mana';
import { useState } from 'react';
import { HubCodeStep } from './HubCodeStep';
import { HubEmailStep } from './HubEmailStep';
import { HubWaitlistStep } from './HubWaitlistStep';
import { OnWaitlistStep } from './OnWaitlistStep';
import { SelectHubStep } from './SelectHubStep';

type Step = 'email' | 'select' | 'waitlist' | 'code' | 'onWaitlist';

/** Gets someone into the hub of their school, with their email address from there. */
export const JoinHubModal = (props: ModalRenderProps) => {
  const [steps, setSteps] = useState<Step[]>(['email']);
  const [email, setEmail] = useState('');
  const [school, setSchool] = useState('');
  const [hubs, setHubs] = useState<StudentHubInfo[]>([]);
  const [hubId, setHubId] = useState<string>();
  const go = (step: Step) => setSteps([...steps, step]);

  const enterCode = (id?: string) => {
    setHubId(id);
    go('code');
  };

  switch (steps.at(-1)) {
    case 'select':
      return (
        <SelectHubStep {...props} email={email} hubs={hubs} onSend={enterCode} onWaitlist={() => go('waitlist')} />
      );

    case 'waitlist':
      return (
        <HubWaitlistStep
          {...props}
          email={email}
          school={school}
          onChange={setSchool}
          onBack={() => setSteps(steps.slice(0, -1))}
          onJoin={() => go('onWaitlist')}
        />
      );

    case 'code':
      return <HubCodeStep {...props} email={email} hubId={hubId} />;

    case 'onWaitlist':
      return <OnWaitlistStep {...props} school={school} onRestart={() => go('email')} />;

    default:
      return (
        <HubEmailStep
          {...props}
          email={email}
          onChange={setEmail}
          onSend={enterCode}
          onSelect={(found) => {
            setHubs(found);
            go('select');
          }}
          onWaitlist={() => go('waitlist')}
        />
      );
  }
};
