import { findPhraseExampleMatch } from '../utils/phrase-example-match';

interface PhraseExampleTextProps {
  phrase: string;
  example: string;
  className?: string;
}

export default function PhraseExampleText({ phrase, example, className }: PhraseExampleTextProps) {
  const match = findPhraseExampleMatch(phrase, example);

  if (!match) return <span className={className}>{example}</span>;

  return (
    <span className={className}>
      {example.slice(0, match.start)}
      <mark className="phrase-example-focus">{example.slice(match.start, match.end)}</mark>
      {example.slice(match.end)}
    </span>
  );
}
