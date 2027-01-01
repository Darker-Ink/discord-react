import type { TextFileRenderProps } from 'discord-mana';
import { TextFilePreview } from '@/features/text-files/components/TextFilePreview';

/** For discord-mana's messages, which only have a card for these files. */
export const renderTextFile = (props: TextFileRenderProps) => <TextFilePreview key={props.url} {...props} />;
