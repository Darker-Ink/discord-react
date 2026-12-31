import { TextButton } from 'discord-mana';
import styles from './AuthLink.module.css';

interface AuthLinkProps {
  text: string;

  /** In front of it. */
  question?: string;

  disabled?: boolean;
  onClick: () => void;
}

/** A line with something else to do. */
export const AuthLink = ({ text, question, disabled, onClick }: AuthLinkProps) => (
  <div className={styles.line}>
    {question && <span className={styles.question}>{question}</span>}
    <TextButton text={text} textVariant="body-sm/normal" disabled={disabled} onClick={onClick} />
  </div>
);
