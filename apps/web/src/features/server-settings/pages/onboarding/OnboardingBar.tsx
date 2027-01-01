import { GuildOnboardingMode } from 'discord-api-types/v10';
import { intl, t } from '@discord/i18n';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { useSafetySection } from '@/features/server-settings/pages/safety/lib/safetyView';
import { UnsavedChangesBar } from '@/shared/components/UnsavedChanges';
import { StepButtons } from './components/wizard/StepButtons';
import { useSavedGuide, useSavedOnboarding } from './hooks/useSavedOnboarding';
import { channelsDraft } from './lib/channelsDraft';
import { guideDraft } from './lib/guideDraft';
import { questionsDraft, useHasQuestionErrors } from './lib/questionsDraft';
import { resetOnboarding, saveStep } from './lib/saveStep';
import { isSetUp, useStep } from './lib/steps';

/** Of the part that's open. */
const useIsChanged = () => {
  const { id } = useOpenGuild();
  const step = useStep(id);
  const saved = useSavedOnboarding(id);

  const isAdvanced = saved.mode === GuildOnboardingMode.OnboardingAdvanced;
  const hasChannels = channelsDraft.useHasChanges(saved);
  const hasQuestions = questionsDraft.useHasChanges(saved);
  const hasGuide = guideDraft.useHasChanges(useSavedGuide(id));

  switch (step) {
    case 'channels':
      return hasChannels || (isAdvanced && hasQuestions);

    case 'questions':
      return hasQuestions;

    case 'guide':
      return hasGuide;

    default:
      return false;
  }
};

/** The first time, each step is saved when it's left, so only mistakes keep the user there. */
const useHasChanges = () => {
  const guild = useOpenGuild();
  const isChanged = useIsChanged();
  const hasErrors = useHasQuestionErrors();

  return isSetUp(guild) ? isChanged : hasErrors;
};

/** The first time, it has "Back" and "Next". */
const useIsShown = () => {
  const guild = useOpenGuild();
  const step = useStep(guild.id);
  const isInSafetyPart = useSafetySection() !== 'overview';
  const isChanged = useIsChanged();

  return isSetUp(guild) ? isChanged : step !== 'landing' && !(step === 'safety' && isInSafetyPart);
};

const Bar = () => {
  const guild = useOpenGuild();
  const step = useStep(guild.id);
  const channels = channelsDraft.useState();
  const questions = questionsDraft.useState();
  const guide = guideDraft.useState();

  if (!isSetUp(guild)) {
    return <StepButtons guild={guild} step={step} />;
  }

  return (
    <UnsavedChangesBar
      isSaving={channels.isSaving || questions.isSaving || guide.isSaving}
      saveLabel={intl.string(t.SAVE)}
      onSave={() => void saveStep(guild, step)}
      onReset={resetOnboarding}
    />
  );
};

export const onboardingChanges = { useHasChanges, useIsShown, Bar };
