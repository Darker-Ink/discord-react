import { Markdown } from 'discord-mana';

/** The texts of a report come with links and bold in them. */
export const ReportMarkdown = ({ text }: { text: string }) => <Markdown content={text} preset="embedDescription" />;
