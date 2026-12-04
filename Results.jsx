import { useState, useMemo } from 'react'
import { summarize, reviewState, letter } from '../utils/helpers.js'
import { OPTION_STYLES, OPTION_BADGES } from './QuestionCard.jsx'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'correct', label: 'Correct' },
  { id: 'wrong', label: 'Incorrect' },
  { id: 'unanswered', label: 'Unanswered' },
]

const STATUS_BADGE = {
  correct: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  wrong: 'border-red-200 bg-red-50 text-red-700',
  unanswered: 'border-slate-200 bg-slate-50 text-slate-600',
}

const STATUS_TEXT = { correct: 'Correct', wrong: 'Incorrect', unanswered: 'Unanswered' }

function ScoreRing({ percent }) {
  const r = 52
  const c = 2 * Math.PI * r
  const offset = c - (percent / 100) * c
  const color = percent >= 70 ? '#059669' : percent >= 50 ? '#d97706' : '#dc2626'
  return (
    <svg width="148" height="148" viewBox="0 0 128 128" role="img" aria-label={`Score ${percent} percent`}>
      <circle cx="64" cy="64" r={r} fill="none" stroke="#e2e8f0" strokeWidth="10" />
      <circle
        cx="64"
        cy="64"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        transform="rotate(-90 64 64)"
      />
      <text x="64" y="72" textAnchor="middle" fontSize="28" fontWeight="700" fill="#0f172a">
        {percent}%
      </text>
    </svg>
  )
}

function ReviewItem({ q, number, a, status, setAnswer }) {
  const answer = a || {}
  return (
    <li className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-slate-900">Question {number}</span>
        <span className={`rounded-full border px-2.5 py-1 font-medium ${STATUS_BADGE[status]}`}>
          {STATUS_TEXT[status]}
        </span>
        <span className="rounded-full border border-slate-200 px-2.5 py-1 text-slate-500">{q.sourceLabel}</span>
        {q.section ? <span className="rounded-full border border-slate-200 px-2.5 py-1 text-slate-500">{q.section}</span> : null}
      </div>
      <p className="whitespace-pre-line font-medium leading-relaxed text-slate-900">{q.q}</p>

      {q.type !== 'short' ? (
        <ul className="mt-3 space-y-2">
          {q.options.map((opt, i) => {
            const state = reviewState(q, answer, i)
            const note =
              state === 'correct' ? 'Your answer (correct)' : state === 'wrong' ? 'Your answer' : state === 'missed' ? 'Correct answer' : ''
            return (
              <li key={i} className={`flex items-start gap-3 rounded-lg border px-3 py-2 text-sm ${OPTION_STYLES[state]}`}>
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded text-xs font-semibold ${OPTION_BADGES[state]}`}>
                  {letter(i)}
                </span>
                <span className="flex-1 whitespace-pre-line leading-relaxed">{opt}</span>
                {note ? <span className="shrink-0 text-xs font-medium">{note}</span> : null}
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="mt-3 space-y-3 text-sm">
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <p className="font-medium text-slate-700">Your answer</p>
            <p className="mt-1 whitespace-pre-line text-slate-700">{answer.text && answer.text.trim() ? answer.text : 'Nothing written.'}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="font-medium text-slate-900">Model answer</p>
            <p className="mt-1 whitespace-pre-line leading-relaxed text-slate-800">{q.answer}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-600">Mark yourself:</span>
            <button
              type="button"
              onClick={() => setAnswer(q.id, { grade: 'right' })}
              className={`rounded-lg border px-3 py-1.5 font-medium transition ${
                answer.grade === 'right'
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-emerald-500'
              }`}
            >
              I got it
            </button>
            <button
              type="button"
              onClick={() => setAnswer(q.id, { grade: 'wrong' })}
              className={`rounded-lg border px-3 py-1.5 font-medium transition ${
                answer.grade === 'wrong'
                  ? 'border-red-600 bg-red-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-red-500'
              }`}
            >
              I missed it
            </button>
          </div>
        </div>
      )}

      {q.explanation ? (
        <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-700">
          <span className="font-semibold text-slate-900">Explanation: </span>
          {q.explanation}
        </p>
      ) : null}
    </li>
  )
}

export default function Results({ session, answers, setAnswer, onHome, onRetry, onRetryMissed }) {
  const { questions, quiz, mode } = session
  const [filter, setFilter] = useState('all')

  const s = useMemo(() => summarize(questions, answers), [questions, answers])
  const notCorrect = s.wrong + s.unanswered

  const bySource = useMemo(() => {
    if (quiz.id !== 'mega') return []
    const map = new Map()
    questions.forEach((q) => {
      const row = map.get(q.sourceLabel) || { label: q.sourceLabel, total: 0, correct: 0 }
      row.total += 1
      if (s.statuses[q.id] === 'correct') row.correct += 1
      map.set(q.sourceLabel, row)
    })
    return Array.from(map.values())
  }, [quiz.id, questions, s.statuses])

  const counts = { all: s.total, correct: s.correct, wrong: s.wrong, unanswered: s.unanswered }
  const list = questions
    .map((q, i) => ({ q, number: i + 1, status: s.statuses[q.id] }))
    .filter((item) => filter === 'all' || item.status === filter)

  const verdict =
    s.percent >= 70 ? 'Strong result.' : s.percent >= 50 ? 'Decent. A little more revision will help.' : 'Keep practising. Review the missed questions below.'

  const hasShort = questions.some((q) => q.type === 'short')

  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-900">Results</h1>
        <p className="mt-1 text-sm text-slate-500">
          {quiz.title} ({mode === 'instant' ? 'instant feedback' : 'exam mode'})
        </p>

        <section className="mt-6 grid gap-6 rounded-2xl border border-slate-200 p-6 sm:grid-cols-[auto,1fr] sm:items-center">
          <div className="flex justify-center">
            <ScoreRing percent={s.percent} />
          </div>
          <div>
            <p className="text-lg font-semibold text-slate-900">{verdict}</p>
            <p className="mt-1 text-sm text-slate-600">
              You got {s.correct} of {s.total} correct.
            </p>
            <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <dt className="text-xs font-medium text-emerald-700">Correct</dt>
                <dd className="text-2xl font-bold text-emerald-800">{s.correct}</dd>
              </div>
              <div className="rounded-xl border border-red-200 bg-red-50 p-3">
                <dt className="text-xs font-medium text-red-700">Incorrect</dt>
                <dd className="text-2xl font-bold text-red-800">{s.wrong}</dd>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <dt className="text-xs font-medium text-slate-600">Unanswered</dt>
                <dd className="text-2xl font-bold text-slate-800">{s.unanswered}</dd>
              </div>
            </dl>
          </div>
        </section>

        {hasShort ? (
          <p className="mt-3 text-sm text-slate-500">
            Short-answer questions are scored by you. Use the buttons in the review to mark each one and the score updates.
          </p>
        ) : null}

        {bySource.length > 0 ? (
          <section className="mt-6 rounded-2xl border border-slate-200 p-5">
            <h2 className="text-base font-semibold text-slate-900">Score by source</h2>
            <ul className="mt-3 space-y-3">
              {bySource.map((row) => {
                const pct = Math.round((row.correct / row.total) * 100)
                return (
                  <li key={row.label}>
                    <div className="flex justify-between text-sm text-slate-700">
                      <span>{row.label}</span>
                      <span>
                        {row.correct}/{row.total} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-blue-700" style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onRetryMissed}
            disabled={notCorrect === 0}
            className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            Retry {notCorrect} not correct
          </button>
          <button
            type="button"
            onClick={onRetry}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400"
          >
            Retake whole quiz
          </button>
          <button
            type="button"
            onClick={onHome}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400"
          >
            Back to all quizzes
          </button>
        </div>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-slate-900">Review</h2>
          <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Filter review">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                  filter === f.id
                    ? 'border-blue-700 bg-blue-700 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                }`}
              >
                {f.label} ({counts[f.id]})
              </button>
            ))}
          </div>

          {list.length === 0 ? (
            <p className="mt-6 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              Nothing here. Pick a different filter.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {list.map((item) => (
                <ReviewItem
                  key={item.q.id}
                  q={item.q}
                  number={item.number}
                  a={answers[item.q.id]}
                  status={item.status}
                  setAnswer={setAnswer}
                />
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  )
}
