import { MaskedLink } from 'discord-mana';
import { openMarkdownLink } from '@/features/text-files/lib/markdown/openMarkdownLink';
import type { MarkdownNode } from '@/features/text-files/lib/markdown/types';
import { Code } from './Code';
import { MarkdownElement } from './MarkdownElement';
import { MarkdownMath } from './MarkdownMath';

const renderNode = (node: MarkdownNode, key: number) => {
  if (typeof node === 'string') {
    return node;
  }

  switch (node.type) {
    case 'element':
      return (
        <MarkdownElement key={key} node={node}>
          {node.children.length > 0 && <MarkdownNodes nodes={node.children} />}
        </MarkdownElement>
      );

    case 'link':
      return (
        <MaskedLink
          key={key}
          href={node.href}
          title={node.title}
          onClick={(event) => openMarkdownLink(event, node.href, node.title)}
        >
          <MarkdownNodes nodes={node.children} />
        </MaskedLink>
      );

    case 'inlineCode':
      return (
        <code key={key} className="inline">
          {node.content}
        </code>
      );

    case 'codeBlock':
      return <Code key={key} text={node.content} language={node.language} />;

    case 'lineBreak':
      return <br key={key} />;

    case 'divider':
      return <hr key={key} />;

    default:
      return <MarkdownMath key={key} {...node} />;
  }
};

// The nodes never change their order, so their place is enough as a key.
export const MarkdownNodes = ({ nodes }: { nodes: MarkdownNode[] }) => nodes.map(renderNode);
