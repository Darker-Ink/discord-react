import { intl, t } from '@discord/i18n';
import { Button, Dialog, Popout, Select, TextButton } from 'discord-mana';
import { useRef, useState } from 'react';
import { useOtherPrograms } from '@/features/games/hooks/useOtherPrograms';
import { addGame } from '@/features/games/lib/registeredGames';
import styles from './AddGame.module.css';

const ProgramPicker = ({ onClose }: { onClose: () => void }) => {
  const programs = useOtherPrograms();
  const [pid, setPid] = useState<string | null>(null);
  const program = programs.find((other) => String(other.pid) === pid);
  const options = programs.map(({ pid: id, name }) => ({ id: String(id), value: String(id), label: name }));

  const add = () => {
    if (program) {
      addGame(program);
      onClose();
    }
  };

  return (
    <Dialog className={styles.picker} aria-label={intl.string(t.SETTINGS_GAMES_ADD_NEW_GAME)}>
      <Select
        selectionMode="single"
        placeholder={intl.string(t.SELECT)}
        value={pid}
        options={options}
        onSelectionChange={(next) => setPid(next ?? null)}
      />

      <div className={styles.actions}>
        <TextButton variant="secondary" text={intl.string(t.CANCEL)} onClick={onClose} />
        <Button text={intl.string(t.SETTINGS_GAMES_ADD_NEW_GAME)} disabled={!program} onClick={add} />
      </div>
    </Dialog>
  );
};

/** For games that Discord doesn't find. */
export const AddGame = () => {
  const buttonRef = useRef<HTMLButtonElement>(null);

  return (
    <div className={styles.hint}>
      <span>{intl.string(t.SETTINGS_GAMES_NOT_SEEING_GAME)}</span>

      <Popout
        targetElementRef={buttonRef}
        position="bottom"
        align="center"
        renderPopout={({ closePopout }) => <ProgramPicker onClose={closePopout} />}
      >
        {(props) => (
          <TextButton
            {...props}
            buttonRef={buttonRef}
            textVariant="body-sm/medium"
            text={intl.string(t.SETTINGS_GAMES_ADD_GAME)}
          />
        )}
      </Popout>
    </div>
  );
};
