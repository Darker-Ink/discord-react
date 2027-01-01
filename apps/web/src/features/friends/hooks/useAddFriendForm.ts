import { APIError } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { explainFriendRequestError, getFriendRequestError, validateUsername } from '@/features/users';
import { client } from '@/shared/lib/client';

export const MAX_NOTE_LENGTH = 120;

interface Result {
  error?: ReactNode;
  success?: ReactNode;
}

/** People also write the @ that's in front of names elsewhere. */
const cleanUsername = (typed: string) => {
  const username = typed.trim();

  return username.startsWith('@') && !username.includes('#') ? username.slice(1) : username;
};

const getNote = (typed: string) => typed.replaceAll('\n', ' ').trim();

const isNoteError = (error: unknown) => error instanceof APIError && ('note' in error.body || 'note' in error.fields);

/** The username and note of a friend request, and what came of sending it. */
export const useAddFriendForm = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [username, setUsername] = useState('');
  const [note, setNote] = useState('');
  const [canSend, setCanSend] = useState(false);
  const [{ error, success }, setResult] = useState<Result>({});

  const changeUsername = (value: string) => {
    setUsername(value);
    setCanSend(value.length > 0);
    setResult({});
  };

  const send = async () => {
    const name = cleanUsername(username);
    const invalid = validateUsername(name);

    if (invalid) {
      setResult({ error: invalid });

      return;
    }

    try {
      await client.relationships.addByUsername(name, { note: getNote(note), location: 'Add Friend' });
      changeUsername('');
      setNote('');
      setResult({ success: intl.format(t.ADD_FRIEND_SUCCESS, { discordTag: name }) });
      inputRef.current?.focus();
    } catch (reason) {
      explainFriendRequestError(reason, name);

      setResult({
        error: isNoteError(reason) ? intl.string(t.ADD_FRIEND_INVALID_MESSAGE) : getFriendRequestError(reason, name),
      });
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void send();
  };

  return { inputRef, username, changeUsername, note, setNote, canSend, error, success, submit };
};
