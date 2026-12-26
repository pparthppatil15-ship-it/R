import React from 'react';

interface SafeMarkdownProps {
  text: string;
  className?: string;
}

function renderInline(line: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches **bold** or [label](https://...)
  const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${idx++}`} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else {
      const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (linkMatch) {
        nodes.push(
          <a
            key={`${keyPrefix}-a-${idx++}`}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#2DD4BF] underline decoration-[#2DD4BF]/40 underline-offset-2 hover:text-[#5EEAD4]"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        nodes.push(token);
      }
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex));
  }
  return nodes;
}

export function SafeMarkdown({ text, className = '' }: SafeMarkdownProps) {
  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (key: string) => {
    if (listItems.length === 0) return;
    elements.push(
      <ul key={key} className="my-2 space-y-1.5 pl-4 list-disc text-slate-200">
        {listItems.map((item, i) => (
          <li key={`${key}-${i}`} className="leading-relaxed">
            {renderInline(item, `${key}-${i}`)}
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`ul-${idx}`);
      return;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.*)$/) || line.match(/^\d+\.\s+(.*)$/);
    if (bulletMatch) {
      listItems.push(bulletMatch[1]);
      return;
    }

    flushList(`ul-${idx}`);

    if (line.startsWith('### ')) {
      elements.push(
        <h4 key={`h4-${idx}`} className="mt-3 mb-1 text-sm font-semibold text-[#5EEAD4]">
          {renderInline(line.slice(4), `h4-${idx}`)}
        </h4>
      );
    } else if (line.startsWith('## ')) {
      elements.push(
        <h3 key={`h3-${idx}`} className="mt-4 mb-1.5 text-base font-semibold text-white">
          {renderInline(line.slice(3), `h3-${idx}`)}
        </h3>
      );
    } else if (line.startsWith('# ')) {
      elements.push(
        <h3 key={`h2-${idx}`} className="mt-4 mb-1.5 text-base font-semibold text-white">
          {renderInline(line.slice(2), `h2-${idx}`)}
        </h3>
      );
    } else {
      elements.push(
        <p key={`p-${idx}`} className="my-1.5 leading-relaxed text-slate-200">
          {renderInline(line, `p-${idx}`)}
        </p>
      );
    }
  });

  flushList('ul-end');

  return <div className={`text-sm ${className}`}>{elements}</div>;
}
