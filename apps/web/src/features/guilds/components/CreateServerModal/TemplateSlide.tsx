import { intl, t } from '@discord-react/intl';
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
      label={template.label}
      onClick={() => onChoose(template)}
      autoFocus={template === EMPTY_SERVER}
    />
  );

  return (
    <SlideLayout
      title="Create Your Server"
      subtitle={intl.string(t.NUF_DESKTOP_TEMPLATES_SUBTITLE)}
      className={styles.slide}
      contentClassName={styles.templates}
      hasScrollbarGutter={false}
      onClose={onClose}
      footer={
        <div className={styles.footer}>
          <Heading variant="heading-lg/semibold">Have an invite already?</Heading>
          <Button variant="secondary" fullWidth text="Join a Server" onClick={onJoin} />
        </div>
      }
    >
      {renderTemplate(EMPTY_SERVER)}

      <Text className={styles.label} variant="body-xs/semibold" color="text-default">
        {intl.string(t.GUILD_TEMPLATE_SELECTOR_OPTION_HEADER)}
      </Text>

      {SERVER_TEMPLATES.map(renderTemplate)}
    </SlideLayout>
  );
};
