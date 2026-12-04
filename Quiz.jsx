import { useState, useEffect } from 'react'
import QuestionCard from './QuestionCard.jsx'
import { getStatus, isTouched } from '../utils/helpers.js'

function cellClass(q, a, mode, current) {
  const base = 'h-9 w-9 rounded-lg border text-sm font-medium transition '
  const ring = current ? 'ring-2 ring-blue-600 ring-offset-1 ' : ''
  const status = getStatus(q, a)
  const revealed = mode === 'instant' && (q.type === 'short' ? Boolean(a && a.grade) : Boolean(a && a.locked))
  let tone = 'border-slate-200 bg-white text-slate-600 hover:border-slate-400'
  if (revealed && status === 'correct') tone = 'border-emerald-400 bg-emerald-50 text-emerald-700'
  else if (revealed && status === 'wrong') tone = 'border-red-400 bg-red-50 text-red-700'
  else if (isTouched(q, a)) tone = 'border-blue-400 bg-blue-50 text-blue-700'
  return base + ring + tone
}

export default function Quiz({ session, answers, setAnswer, onFinish, onExit }) {
  const { questions, mode, quiz } = session
  const total = questions.length
  const [idx, setIdx] = useState(0)
  const [gridOpen, setGridOpen] = useState(false)

  const q = questions[idx]
  const answeredCount = questions.filter((x) => isTouched(x, answers[x.id])).length
  const progress = Math.round((answeredCount / total) * 100)
  const isLast = idx === total - 1

  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target && e.target.tagName
      if (tag === 'TEXTAREA' || tag === 'INPUT') return
      if (e.key === 'ArrowRight') setIdx((i) => Math.min(i + 1, total - 1))
      if (e.key === 'ArrowLeft') setIdx((i) => Math.max(i - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [total])

  const go = (i) => {
    setIdx(i)
    window.scrollTo(0, 0)
  }

  const finish = () => {
    const gradable = questions.filter((x) => x.type !== 'short')
    const left = gradable.filter((x) => getStatus(x, answers[x.id]) === 'unanswered').length
    if (left > 0) {
      const ok = window.confirm(`You have ${left} unanswered question${left === 1 ? '' : 's'}. Finish anyway?`)
      if (!ok) return
    }
    onFinish()
  }

  const exit = () => {
    if (window.confirm('Leave this quiz? Your progress will be lost.')) onExit()
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-3xl px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{quiz.title}</p>
              <p className="text-xs text-slate-500">
                Question {idx + 1} of {total} <span className="text-slate-400">|</span>{' '}
                {mode === 'instant' ? 'Instant feedback' : 'Exam mode'}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setGridOpen((o) => !o)}
                aria-expanded={gridOpen}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-slate-400"
              >
                Questions
              </button>
              <button
                type="button"
                onClick={finish}
                className="rounded-lg bg-blue-700 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-blue-800"
              >
                Finish
              </button>
              <button
                type="button"
                onClick={exit}
                aria-label="Leave quiz"
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:border-slate-400"
              >
                Exit
              </button>
            </div>
          </div>

          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Questions answered"
          >
            <div className="h-full rounded-full bg-blue-700 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {answeredCount} of {total} answered
          </p>

          {gridOpen ? (
            <div className="mt-3 max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3">
              <div className="flex flex-wrap gap-2">
                {questions.map((x, i) => (
                  <button
                    key={x.id}
                    type="button"
                    onClick={() => {
                      go(i)
                      setGridOpen(false)
                    }}
                    aria-label={`Go to question ${i + 1}`}
                    aria-current={i === idx ? 'true' : undefined}
                    className={cellClass(x, answers[x.id], mode, i === idx)}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-xs text-slate-500">
                {mode === 'instant'
                  ? 'Green: correct. Red: incorrect. Blue: in progress.'
                  : 'Blue: answered. White: not answered yet.'}
              </p>
            </div>
          ) : null}
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6">
        <QuestionCard
          key={q.id}
          q={q}
          a={answers[q.id]}
          mode={mode}
          onChange={(patch) => setAnswer(q.id, patch)}
        />

        <nav className="mt-6 flex items-center justify-between gap-3" aria-label="Question navigation">
          <button
            type="button"
            onClick={() => go(Math.max(idx - 1, 0))}
            disabled={idx === 0}
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>
          {isLast ? (
            <button
              type="button"
              onClick={finish}
              className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              {mode === 'exam' ? 'Finish and grade' : 'Finish quiz'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => go(idx + 1)}
              className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              Next
            </button>
          )}
        </nav>
        <p className="mt-4 text-center text-xs text-slate-400">Tip: use the left and right arrow keys to move between questions.</p>
      </main>
    </div>
  )
}
