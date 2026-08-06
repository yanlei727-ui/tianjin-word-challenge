import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Keyboard, ListChecks, RotateCcw, Volume2 } from 'lucide-react';
import { UNIQUE_VERB_PHRASES, type PracticePhrase } from '../data/verb-phrases';
import { speakWord, stopSpeaking } from '../utils/speech';
import PhraseExampleText from '../components/PhraseExampleText';

type PracticeMode = 'choice' | 'spelling';

const ROUND_SIZE = 10;

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
  }
  return result;
}

function createRound(): PracticePhrase[] {
  return shuffle(UNIQUE_VERB_PHRASES).slice(0, ROUND_SIZE);
}

function createOptions(target: PracticePhrase): string[] {
  const distractors = shuffle(
    UNIQUE_VERB_PHRASES.filter((item) => item.id !== target.id),
  )
    .slice(0, 3)
    .map((item) => item.phrase);
  return shuffle([target.phrase, ...distractors]);
}

function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/…/g, '...')
    .replace(/\s+/g, ' ');
}

export default function VerbPhrasePracticePage() {
  const [mode, setMode] = useState<PracticeMode>('choice');
  const [questions, setQuestions] = useState(createRound);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [answered, setAnswered] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongPhrases, setWrongPhrases] = useState<PracticePhrase[]>([]);
  const [finished, setFinished] = useState(false);

  const current = questions[questionIndex];
  const options = useMemo(() => (current ? createOptions(current) : []), [current]);

  useEffect(() => () => stopSpeaking(), []);

  const resetRound = (nextMode: PracticeMode = mode) => {
    stopSpeaking();
    setMode(nextMode);
    setQuestions(createRound());
    setQuestionIndex(0);
    setSelected(null);
    setInput('');
    setAnswered(false);
    setCorrect(false);
    setCorrectCount(0);
    setWrongPhrases([]);
    setFinished(false);
  };

  const recordAnswer = (isCorrect: boolean) => {
    setCorrect(isCorrect);
    setAnswered(true);
    if (isCorrect) {
      setCorrectCount((count) => count + 1);
    } else {
      setWrongPhrases((items) => [...items, current]);
    }
    speakWord(current.phrase);
  };

  const handleChoice = (answer: string) => {
    if (answered) return;
    setSelected(answer);
    recordAnswer(answer === current.phrase);
  };

  const handleSpelling = () => {
    if (answered || !input.trim()) return;
    recordAnswer(normalizeAnswer(input) === normalizeAnswer(current.phrase));
  };

  const handleNext = () => {
    if (questionIndex >= questions.length - 1) {
      setFinished(true);
      return;
    }
    setQuestionIndex((index) => index + 1);
    setSelected(null);
    setInput('');
    setAnswered(false);
    setCorrect(false);
  };

  if (finished) {
    const accuracy = Math.round((correctCount / questions.length) * 100);
    return (
      <div className="page phrase-practice-page">
        <div className="result-card">
          <div className="result-celebration">{accuracy >= 80 ? '🎉' : accuracy >= 60 ? '💪' : '📚'}</div>
          <h2>本轮短语训练完成</h2>
          <div className="result-score">{accuracy}%</div>
          <div className="result-details">
            <div>✅ 答对：{correctCount} 题</div>
            <div>❌ 答错：{questions.length - correctCount} 题</div>
            <div>📊 正确率：{accuracy}%</div>
          </div>
          {wrongPhrases.length > 0 && (
            <div className="pp-review">
              <h3>本轮需要复习</h3>
              {wrongPhrases.map((item) => (
                <div key={item.id} className="pp-review-row">
                  <strong>{item.phrase}</strong><span>{item.meaning}</span>
                </div>
              ))}
            </div>
          )}
          <div className="result-actions">
            <button className="btn-action btn-primary btn-large" onClick={() => resetRound()}>
              <RotateCcw size={18} /> 再来一轮
            </button>
            <Link to="/verb-phrases" className="btn-action">返回短语清单</Link>
            <Link to="/vocabulary" className="btn-action">返回词汇中心</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page phrase-practice-page">
      <div className="pp-header">
        <Link to="/vocabulary" className="wl-back">← 返回词汇中心</Link>
        <h1>动词短语核心训练</h1>
        <p>从 {UNIQUE_VERB_PHRASES.length} 个不重复短语中随机抽取，每轮练习 {ROUND_SIZE} 题。</p>
      </div>

      <div className="pp-mode-tabs">
        <button className={mode === 'choice' ? 'active' : ''} onClick={() => resetRound('choice')}>
          <ListChecks size={18} /> 释义选短语
        </button>
        <button className={mode === 'spelling' ? 'active' : ''} onClick={() => resetRound('spelling')}>
          <Keyboard size={18} /> 中文提示默写
        </button>
      </div>

      <div className="learn-progress-bar pp-progress">
        <span>{questionIndex + 1} / {questions.length}</span>
        <div className="progress-bar">
          <div className="progress-bar-fill" style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }} />
        </div>
      </div>

      <div className="quiz-card pp-card">
        <div className="quiz-type-label">{mode === 'choice' ? '中文释义 → 选择短语' : '中文释义 → 默写短语'}</div>
        <div className="pp-meaning">{current.meaning}</div>

        {mode === 'choice' ? (
          <div className="quiz-options">
            {options.map((option, index) => (
              <button
                key={option}
                className={`quiz-option ${answered
                  ? option === current.phrase
                    ? 'correct'
                    : option === selected
                      ? 'wrong'
                      : 'disabled'
                  : ''}`}
                onClick={() => handleChoice(option)}
                disabled={answered}
              >
                <span className="option-letter">{String.fromCharCode(65 + index)}</span>
                <span className="option-text">{option}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="pp-spelling">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && handleSpelling()}
              placeholder="请输入完整英文短语"
              disabled={answered}
              autoFocus
            />
            {!answered && (
              <button className="btn-action btn-primary" onClick={handleSpelling} disabled={!input.trim()}>
                检查答案
              </button>
            )}
          </div>
        )}

        {answered && (
          <>
            <div className={`quiz-feedback ${correct ? 'correct' : 'wrong'}`}>
              {correct ? '✅ 回答正确！' : `❌ 正确答案：${current.phrase}`}
            </div>
            <div className="pp-example-card">
              <div>
                <span className="pp-example-label">中考语境例句</span>
                <PhraseExampleText
                  phrase={current.phrase}
                  example={current.example}
                  className="pp-example-en"
                />
                <span>{current.exampleZh}</span>
              </div>
              <button
                type="button"
                className="phrase-speak"
                onClick={() => speakWord(current.example)}
                aria-label="朗读例句"
                title="朗读例句"
              >
                <Volume2 size={17} />
              </button>
            </div>
            <div className="pp-answer-actions">
              <button className="btn-speak" onClick={() => speakWord(current.phrase)}>
                <Volume2 size={18} /> 朗读短语
              </button>
              <button className="btn-action btn-primary" onClick={handleNext}>
                {questionIndex < questions.length - 1 ? '下一题 →' : '查看结果'}
              </button>
            </div>
          </>
        )}

        <div className="quiz-score-bar">
          <span className="score-correct"><CheckCircle2 size={16} /> {correctCount}</span>
          <span className="score-wrong">答错 {wrongPhrases.length}</span>
        </div>
      </div>
    </div>
  );
}
