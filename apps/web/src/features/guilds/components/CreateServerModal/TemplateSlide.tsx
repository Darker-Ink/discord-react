import { Button, Heading, Text } from 'discord-mana';
import { EMPTY_SERVER, SERVER_TEMPLATES, type ServerTemplate } from '@/features/guilds/lib/serverTemplates';
import { OptionRow } from './OptionRow';
import { SlideLayout } from './SlideLayout';
import styles from './TemplateSlide.module.css';

interface TemplateSlideProps {
  onChoose: (template: ServerTemplate) => void;
  onJoin: () => void;
  onClose: () => void;
}

export const TemplateSlide = ({ onChoose, onJoin, onClose }: TemplateSlideProps) => {
  const renderTemplate = (template: ServerTemplate) => (
    <OptionRow
      key={template.code}
      icon={template.icon}
      iconColor={template.iconColor}
      label={template.label}
      onClick={() => onChoose(template)}
      autoFocus={template === EMPTY_SERVER}
    />
  );

  return (
    <SlideLayout
      title="Create Your Server"
      subtitle={'Your server is where you and your friends hang out.\nMake yours and start talking.'}
      contentClassName={styles.templates}
      onClose={onClose}
      footer={
        <div className={styles.footer}>
          <Heading variant="heading-lg/semibold">Have an invite already?</Heading>
          <Button variant="secondary" fullWidth text="Join a Server" onClick={onJoin} />
        </div>
      }
    >
      {renderTemplate(EMPTY_SERVER)}

      <Text className={styles.label} variant="body-sm/medium" color="text-default">
        Start from a template
      </Text>

      {SERVER_TEMPLATES.map(renderTemplate)}
    </SlideLayout>
  );
};
