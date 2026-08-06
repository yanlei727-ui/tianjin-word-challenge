import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpenCheck, Search, Volume2 } from 'lucide-react';
import { speakWord } from '../utils/speech';
import PhraseExampleText from '../components/PhraseExampleText';
import {
  CORE_PHRASE_COUNT,
  CORE_VERB_PHRASE_GROUPS,
  PARTICLE_PHRASE_COUNT,
  PARTICLE_PHRASE_GROUPS,
} from '../data/verb-phrases';
import { VERB_PHRASE_EXAMPLES } from '../data/verb-phrase-examples';

type ViewMode = 'verb' | 'particle';

export default function VerbPhrasesPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('verb');
  const [search, setSearch] = useState('');
  const sourceGroups = viewMode === 'verb' ? CORE_VERB_PHRASE_GROUPS : PARTICLE_PHRASE_GROUPS;

  const groups = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return sourceGroups;

    return sourceGroups
      .map((item) => ({
        ...item,
        phrases: item.phrases.filter(({ phrase, meaning }) => {
          const phraseExample = VERB_PHRASE_EXAMPLES[phrase];
          return [phrase, meaning, phraseExample?.example, phraseExample?.exampleZh]
            .some((value) => value?.toLowerCase().includes(query));
        }),
      }))
      .filter((item) => item.phrases.length > 0);
  }, [search, sourceGroups]);

  const resultCount = groups.reduce((total, item) => total + item.phrases.length, 0);

  return (
    <div className="page phrase-page">
      <div className="phrase-hero">
        <div>
          <Link to="/vocabulary" className="wl-back">← 返回词汇中心</Link>
          <div className="phrase-title-row">
            <span className="phrase-title-icon"><BookOpenCheck size={28} /></span>
            <div>
              <h1>中考英语动词短语</h1>
              <p>天津中考高频搭配 · 两种分类方式对照记忆</p>
            </div>
          </div>
        </div>
        <div className="phrase-stat">
          <strong>{CORE_PHRASE_COUNT}</strong>
          <span>条核心动词搭配</span>
        </div>
      </div>

      <div className="phrase-toolbar">
        <div className="phrase-tabs" role="tablist" aria-label="短语分类方式">
          <button
            type="button"
            className={viewMode === 'verb' ? 'active' : ''}
            onClick={() => setViewMode('verb')}
          >
            按核心动词 <span>{CORE_PHRASE_COUNT}</span>
          </button>
          <button
            type="button"
            className={viewMode === 'particle' ? 'active' : ''}
            onClick={() => setViewMode('particle')}
          >
            按介词/副词 <span>{PARTICLE_PHRASE_COUNT}</span>
          </button>
        </div>
        <label className="phrase-search">
          <Search size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="搜索短语或中文释义…"
          />
        </label>
      </div>

      <div className="phrase-tip">
        {viewMode === 'verb'
          ? '先围绕同一个核心动词成组记忆，建立词义联想。'
          : '横向对比相同介词或副词的不同搭配，重点区分易混短语。'}
        {search && <span> 当前找到 {resultCount} 条结果。</span>}
      </div>

      <div className="phrase-group-grid">
        {groups.map((item) => (
          <section className="phrase-group-card" key={item.key}>
            <header>
              <h2>{item.title}</h2>
              <span className="phrase-frequency">10年{item.frequency}考</span>
              <span className="phrase-group-count">{item.phrases.length} 条</span>
            </header>
            <div className="phrase-list">
              {item.phrases.map(({ phrase, meaning }) => {
                const phraseExample = VERB_PHRASE_EXAMPLES[phrase];
                return (
                <div className="phrase-row" key={`${item.key}-${phrase}`}>
                  <button
                    type="button"
                    className="phrase-speak"
                    onClick={() => speakWord(phrase)}
                    aria-label={`朗读 ${phrase}`}
                    title="朗读短语"
                  >
                    <Volume2 size={17} />
                  </button>
                  <div className="phrase-word-block">
                    <strong>{phrase}</strong>
                    <span>{meaning}</span>
                  </div>
                  <div className="phrase-example-block">
                    <PhraseExampleText
                      phrase={phrase}
                      example={phraseExample.example}
                      className="phrase-example-en"
                    />
                    <span className="phrase-example-zh">{phraseExample.exampleZh}</span>
                  </div>
                </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {groups.length === 0 && (
        <div className="phrase-empty">没有找到匹配的短语，请换一个关键词试试。</div>
      )}

      <p className="phrase-source">
        内容来源：《中考专项精品试题分类·英语》专题6“动词和动词短语”考点清单；“10年X考”表示近10年考查次数。
      </p>
    </div>
  );
}
