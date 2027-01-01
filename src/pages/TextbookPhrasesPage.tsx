import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpenCheck, Check, ChevronLeft, ChevronRight, RotateCcw, Search, Volume2 } from 'lucide-react';
import { TEXTBOOK_PHRASES, type TextbookPhrase } from '../data/textbook-phrases';
import { speakWord } from '../utils/speech';

type Mode = 'list' | 'flash' | 'quiz';
type Progress = { mastered: number[]; wrong: number[] };

const STORAGE_KEY = 'chenchen-textbook-phrases-progress-v1';
const ROUND_SIZE = 10;

function readProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { mastered: [], wrong: [] };
    const value = JSON.parse(raw) as Progress;
    return {
      mastered: Array.isArray(value.mastered) ? value.mastered : [],
      wrong: Array.isArray(value.wrong) ? value.wrong : [],
    };
  } catch {
    return { mastered: [], wrong: [] };
  }
}

function shuffle<T,>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function normalize(value: string) {
  return value.toLowerCase().trim().replace(/[.…]/g, '.').replace(/\s+/g, ' ');
}

export default function TextbookPhrasesPage() {
  const [mode, setMode] = useState<Mode>('list');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'learning' | 'mastered'>('all');
  const [progress, setProgress] = useState<Progress>(readProgress);
  const [flashIndex, setFlashIndex] = useState(0);
  const [showMeaning, setShowMeaning] = useState(false);
  const [round, setRound] = useState<TextbookPhrase[]>(() => shuffle(TEXTBOOK_PHRASES).slice(0, ROUND_SIZE));
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const mastered = new Set(progress.mastered);
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return TEXTBOOK_PHRASES.filter((item) => {
      const matchesQuery = !query || item.phrase.toLowerCase().includes(query) || item.meaning.toLowerCase().includes(query);
      const matchesFilter = filter === 'all' || (filter === 'mastered' ? mastered.has(item.id) : !mastered.has(item.id));
      return matchesQuery && matchesFilter;
    });
  }, [search, filter, progress.mastered]);

  const current = round[questionIndex];
  const options = useMemo(() => {
    if (!current) return [];
    const distractors = shuffle(TEXTBOOK_PHRASES.filter((item) => item.id !== current.id)).slice(0, 3).map((item) => item.phrase);
    return shuffle([current.phrase, ...distractors]);
  }, [current]);

  function saveProgress(next: Progress) {
    setProgress(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* local storage unavailable */ }
  }

  function markMastered(item: TextbookPhrase, value: boolean) {
    const ids = new Set(progress.mastered);
    if (value) ids.add(item.id); else ids.delete(item.id);
    saveProgress({ ...progress, mastered: [...ids] });
  }

  function startRound() {
    setRound(shuffle(TEXTBOOK_PHRASES).slice(0, ROUND_SIZE));
    setQuestionIndex(0);
    setSelected(null);
    setAnswered(false);
    setCorrectCount(0);
    setFinished(false);
    setMode('quiz');
  }

  function answer(value: string) {
    if (!current || answered) return;
    const isCorrect = value === current.phrase;
    setSelected(value);
    setAnswered(true);
    if (isCorrect) setCorrectCount((count) => count + 1);
    else if (!progress.wrong.includes(current.id)) {
      saveProgress({ ...progress, wrong: [...progress.wrong, current.id] });
    }
  }

  function nextQuestion() {
    if (questionIndex >= round.length - 1) {
      setFinished(true);
      return;
    }
    setQuestionIndex((index) => index + 1);
    setSelected(null);
    setAnswered(false);
  }

  const flashItem = TEXTBOOK_PHRASES[flashIndex];

  return (
    <div className="page textbook-phrases-page">
      <div className="tp-hero">
        <Link to="/vocabulary" className="wl-back"><ArrowLeft size={16} /> 返回词汇中心</Link>
        <div className="tp-title-row">
          <span className="tp-icon"><BookOpenCheck size={28} /></span>
          <div>
            <h1>课本重点词组</h1>
            <p>淳淳专属 · 根据19张课本图片整理的重点表达</p>
          </div>
        </div>
        <div className="tp-stats">
          <div><strong>{TEXTBOOK_PHRASES.length}</strong><span>条重点表达</span></div>
          <div><strong>{progress.mastered.length}</strong><span>已掌握</span></div>
          <div><strong>{TEXTBOOK_PHRASES.length - progress.mastered.length}</strong><span>待复习</span></div>
        </div>
        <div className="tp-progress"><span style={{ width: `${progress.mastered.length / TEXTBOOK_PHRASES.length * 100}%` }} /></div>
      </div>

      <div className="tp-mode-tabs" role="tablist" aria-label="学习方式">
        <button className={mode === 'list' ? 'active' : ''} onClick={() => setMode('list')}>词组清单</button>
        <button className={mode === 'flash' ? 'active' : ''} onClick={() => { setMode('flash'); setShowMeaning(false); }}>闪卡记忆</button>
        <button className={mode === 'quiz' ? 'active' : ''} onClick={startRound}>10题测验</button>
      </div>

      {mode === 'list' && (
        <>
          <label className="tp-search"><Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="搜索英文词组或中文释义…" /></label>
          <div className="tp-filters">
            {(['all', 'learning', 'mastered'] as const).map((key) => (
              <button key={key} className={filter === key ? 'active' : ''} onClick={() => setFilter(key)}>
                {key === 'all' ? '全部' : key === 'learning' ? '待掌握' : '已掌握'}
              </button>
            ))}
            <span>找到 {filtered.length} 条</span>
          </div>
          <div className="tp-list">
            {filtered.map((item) => (
              <article className={mastered.has(item.id) ? 'tp-item mastered' : 'tp-item'} key={item.id}>
                <div className="tp-item-main">
                  <span className="tp-number">{String(item.id).padStart(2, '0')}</span>
                  <div className="tp-item-text"><strong>{item.phrase}</strong><span>{item.meaning}</span></div>
                </div>
                <div className="tp-item-actions">
                  <button className="tp-icon-button" onClick={() => speakWord(item.phrase)} aria-label={`朗读 ${item.phrase}`}><Volume2 size={18} /></button>
                  <button className={mastered.has(item.id) ? 'tp-master-button active' : 'tp-master-button'} onClick={() => markMastered(item, !mastered.has(item.id))}>
                    {mastered.has(item.id) ? <><Check size={15} /> 已掌握</> : '标记掌握'}
                  </button>
                </div>
              </article>
            ))}
            {filtered.length === 0 && <div className="tp-empty">没有找到相关词组，试试其他关键词。</div>}
          </div>
        </>
      )}

      {mode === 'flash' && flashItem && (
        <section className="tp-flash">
          <div className="tp-flash-count">{flashIndex + 1} / {TEXTBOOK_PHRASES.length}</div>
          <button className="tp-flash-card" onClick={() => setShowMeaning((value) => !value)}>
            <span className="tp-flash-label">{showMeaning ? '中文释义' : '先想一想英文意思'}</span>
            <strong>{showMeaning ? flashItem.meaning : flashItem.phrase}</strong>
            <small>{showMeaning ? flashItem.phrase : '点击卡片翻面查看释义'}</small>
          </button>
          <div className="tp-flash-actions">
            <button onClick={() => speakWord(flashItem.phrase)}><Volume2 size={17} /> 朗读</button>
            <button onClick={() => { markMastered(flashItem, false); setShowMeaning(true); }}>还不熟</button>
            <button className="primary" onClick={() => { markMastered(flashItem, true); setShowMeaning(false); setFlashIndex((i) => (i + 1) % TEXTBOOK_PHRASES.length); }}>我掌握了 <Check size={16} /></button>
          </div>
          <div className="tp-flash-nav">
            <button onClick={() => { setFlashIndex((i) => (i - 1 + TEXTBOOK_PHRASES.length) % TEXTBOOK_PHRASES.length); setShowMeaning(false); }}><ChevronLeft size={17} /> 上一个</button>
            <button onClick={() => { setFlashIndex((i) => (i + 1) % TEXTBOOK_PHRASES.length); setShowMeaning(false); }}>下一个 <ChevronRight size={17} /></button>
          </div>
        </section>
      )}

      {mode === 'quiz' && (
        finished ? (
          <section className="tp-result">
            <div className="tp-result-icon">🎉</div>
            <h2>本轮完成！</h2>
            <strong>{correctCount} / {round.length}</strong>
            <p>正确率 {Math.round(correctCount / round.length * 100)}%。答错的内容会保留在本次学习记录中，建议回到词组清单复习。</p>
            <button className="tp-primary-button" onClick={startRound}><RotateCcw size={17} /> 再练一轮</button>
          </section>
        ) : current ? (
          <section className="tp-quiz">
            <div className="tp-quiz-top"><span>第 {questionIndex + 1} / {round.length} 题</span><span>答对 {correctCount} 题</span></div>
            <div className="tp-quiz-progress"><span style={{ width: `${(questionIndex + 1) / round.length * 100}%` }} /></div>
            <p className="tp-quiz-label">根据中文释义，选择正确的英文表达</p>
            <h2>{current.meaning}</h2>
            <div className="tp-options">
              {options.map((option) => (
                <button key={option} disabled={answered} className={answered ? option === current.phrase ? 'correct' : option === selected ? 'wrong' : '' : ''} onClick={() => answer(option)}>
                  {option}
                </button>
              ))}
            </div>
            {answered && <div className={selected === current.phrase ? 'tp-feedback correct' : 'tp-feedback wrong'}>
              {selected === current.phrase ? '回答正确！' : `正确答案：${current.phrase}`}
              <button onClick={() => speakWord(current.phrase)}><Volume2 size={16} /> 朗读</button>
            </div>}
            {answered && <button className="tp-primary-button tp-next" onClick={nextQuestion}>{questionIndex === round.length - 1 ? '查看结果' : '下一题 →'}</button>}
          </section>
        ) : null
      )}
      <p className="tp-source">学习内容依据已核对的课本红笔重点清单整理。学习进度仅保存在当前浏览器，不影响原有单词学习记录。</p>
    </div>
  );
}
