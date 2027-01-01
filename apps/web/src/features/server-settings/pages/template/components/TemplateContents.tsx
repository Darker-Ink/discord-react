import { intl, t, type PlainMessage } from '@discord/i18n';
import { CircleCheckIcon, CircleXIcon, Heading } from 'discord-mana';
import styles from './TemplateContents.module.css';

const COPIED = [
  t.GUILD_TEMPLATES_FORM_DESCRIPTION_CHANNELS,
  t.GUILD_TEMPLATES_FORM_DESCRIPTION_ROLES,
  t.GUILD_TEMPLATES_FORM_DESCRIPTION_SETTINGS,
];

const LEFT_OUT = [
  t.GUILD_TEMPLATES_FORM_DESCRIPTION_MESSAGES,
  t.GUILD_TEMPLATES_FORM_DESCRIPTION_MEMBERS,
  t.GUILD_TEMPLATES_FORM_DESCRIPTION_PERKS,
];

interface ListProps {
  title: PlainMessage;
  items: PlainMessage[];
  isCopied?: boolean;
}

const List = ({ title, items, isCopied }: ListProps) => {
  const Icon = isCopied ? CircleCheckIcon : CircleXIcon;

  return (
    <div className={styles.list}>
      <Heading variant="body-sm/medium">{intl.string(title)}</Heading>

      {items.map((item, index) => (
        <div key={index} className={styles.item}>
          <Icon
            size="md"
            color={isCopied ? 'var(--green-360)' : 'var(--red-400)'}
            secondaryColor="var(--white)"
            className={styles.icon}
          />

          {intl.string(item)}
        </div>
      ))}
    </div>
  );
};

/** What a template takes from the server, and what it doesn't. */
export const TemplateContents = () => (
  <div className={styles.box}>
    <List title={t.GUILD_TEMPLATES_FORM_DESCRIPTION_WILL_COPY} items={COPIED} isCopied />
    <List title={t.GUILD_TEMPLATES_FORM_DESCRIPTION_WONT_COPY} items={LEFT_OUT} />
  </div>
);
