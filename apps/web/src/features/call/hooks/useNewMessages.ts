import { MessageType, type Message } from '@discord/core';
import { useEffect, useRef, useState } from 'react';
import { client } from '@/shared/lib/client';

const MAX_MESSAGES = 3;

/** In milliseconds. Each new message starts it again. */
const DURATION = 10_000;

/** What a stage says about itself isn't worth showing. */
const IGNORED_TYPES = new Set<MessageType>([
  MessageType.StageStart,
  MessageType.StageEnd,
  MessageType.StageSpeaker,
  MessageType.StageRaiseHand,
  MessageType.StageTopic,
]);

/** The last few messages that came in, for a short while. They stay while `isHeld`. */
export const useNewMessages = (channelId: string, isHeld: boolean) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const isHeldRef = useRef(isHeld);

  useEffect(() => {
    isHeldRef.current = isHeld;
  }, [isHeld]);

  useEffect(() => {
    return client.subscribe('MESSAGE_CREATE', (message) => {
      if (message.channel_id === channelId && !IGNORED_TYPES.has(message.type) && !isHeldRef.current) {
        setMessages((known) => [...known, message as Message].slice(-MAX_MESSAGES));
      }
    });
  }, [channelId]);

  useEffect(() => {
    if (messages.length === 0 || isHeld) {
      return;
    }

    const timer = setTimeout(() => setMessages([]), DURATION);

    return () => clearTimeout(timer);
  }, [messages, isHeld]);

  return messages;
};
