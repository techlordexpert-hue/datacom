import { letter } from '../utils/helpers.js'

export const OPTION_STYLES = {
  idle: 'border-slate-200 bg-white',
  selected: 'border-blue-600 bg-blue-50 ring-1 ring-blue-600',
  correct: 'border-emerald-500 bg-emerald-50 text-emerald-900',
  wrong: 'border-red-500 bg-red-50 text-red-900',
  missed: 'border-dashed border-emerald-500 bg-white text-emerald-800',
}

export const OPTION_BADGES = {
  idle: 'bg-slate-100 text-slate-600',
  selected: 'bg-blue-700 text-white',
  correct: 'bg-emerald-600 text-white',
  wrong: 'bg-red-600 text-white',
  missed: 'bg-emerald-100 text-emerald-700',
}

const TYPE_LABEL = {
  mcq: 'Multiple choice',
  multi: 'Select all that apply',
  short: 'Short answer / essay',
}

export default function QuestionCard({ q, a, mode, onChange }) {
  const answer = a || {}
  const instant = mode === 'instant'
  const locked = instant && Boolean(answer.locked)
  const sel = answer.sel

  const isSelected = (i) => (q.type === 'multi' ? (sel || []).includes(i) : sel === i)
  const isCorrect = (i) => (q.type === 'multi' ? q.answer.includes(i) : q.answer === i)

  const optionState = (i) => {
    if (locked) {
      if (isCorrect(i)) return isSelected(i) ? 'correct' : 'missed'
      return isSelected(i) ? 'wrong' : 'idle'
    }
    return isSelected(i) ? 'selected' : 'idle'
  }

  const choose = (i) => {
    if (locked) return
    if (q.type === 'multi') {
      const cur = Array.isArray(sel) ? sel : []
      const next = cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]
      onChange({ sel: next })
    } else {
      onChange({ sel: i, locked: instant })
    }
  }

  const multiCorrect =
    q.type === 'multi' &&
    (sel || []).length === q.answer.length &&
    q.answer.every((x) => (sel || []).includes(x))
  const mcqCorrect = q.type === 'mcq' && sel === q.answer

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span className="rounded-full border border-slate-200 px-2.5 py-1">{TYPE_LABEL[q.type]}</span>
        <span className="rounded-full border border-slate-200 px-2.5 py-1">{q.sourceLabel}</span>
        {q.section ? <span className="rounded-full border border-slate-200 px-2.5 py-1">{q.section}</span> : null}
      </div>

      <h2 className="whitespace-pre-line text-lg font-semibold leading-relaxed text-slate-900 sm:text-xl">{q.q}</h2>

      {q.type === 'multi' ? (
        <p className="mt-2 text-sm text-slate-500">Choose {q.answer.length} answers.</p>
      ) : null}

      {q.type !== 'short' ? (
        <div className="mt-5 space-y-3" role={q.type === 'multi' ? 'group' : 'radiogroup'}>
          {q.options.map((opt, i) => {
            const state = optionState(i)
            const hover = !locked && state === 'idle' ? ' hover:border-slate-400 hover:bg-slate-50' : ''
            const dim = locked && state === 'idle' ? ' opacity-60' : ''
            return (
              <button
                key={i}
                type="button"
                disabled={locked}
                aria-pressed={isSelected(i)}
                onClick={() => choose(i)}
                className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition disabled:cursor-default ${OPTION_STYLES[state]}${hover}${dim}`}
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-sm font-semibold ${OPTION_BADGES[state]}`}
                >
                  {letter(i)}
                </span>
                <span className="whitespace-pre-line leading-relaxed">{opt}</span>
              </button>
            )
          })}
        </div>
      ) : null}

      {q.type === 'multi' && instant && !locked ? (
        <button
          type="button"
          onClick={() => onChange({ locked: true })}
          disabled={!sel || !sel.length}
          className="mt-4 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
        >
          Check answer
        </button>
      ) : null}

      {locked && q.type !== 'short' ? (
        <div
          className={`mt-5 rounded-xl border p-4 text-sm leading-relaxed ${
            mcqCorrect || multiCorrect ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'
          }`}
          role="status"
        >
          <p className={`font-semibold ${mcqCorrect || multiCorrect ? 'text-emerald-800' : 'text-red-800'}`}>
            {mcqCorrect || multiCorrect
              ? 'Correct.'
              : `Not quite. Correct answer: ${(q.type === 'multi' ? q.answer : [q.answer]).map(letter).join(', ')}.`}
          </p>
          {q.explanation ? <p className="mt-1 text-slate-700">{q.explanation}</p> : null}
        </div>
      ) : null}

      {q.type === 'short' ? (
        <div className="mt-5">
          <label htmlFor={`text-${q.id}`} className="mb-2 block text-sm font-medium text-slate-700">
            Your answer (optional, for your own practice)
          </label>
          <textarea
            id={`text-${q.id}`}
            value={answer.text || ''}
            onChange={(e) => onChange({ text: e.target.value })}
            rows={6}
            placeholder="Write your answer here..."
            className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400"
          />

          {instant && !answer.revealed ? (
            <button
              type="button"
              onClick={() => onChange({ revealed: true })}
              className="mt-3 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              Show model answer
            </button>
          ) : null}

          {!instant ? (
            <p className="mt-3 text-sm text-slate-500">
              In exam mode the model answer appears on the results page, where you can mark yourself.
            </p>
          ) : null}

          {instant && answer.revealed ? (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">Model answer</p>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-800">{q.answer}</p>
              {q.explanation ? <p className="mt-3 text-sm text-slate-600">Tip: {q.explanation}</p> : null}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-sm text-slate-600">How did you do?</span>
                <button
                  type="button"
                  onClick={() => onChange({ grade: 'right' })}
                  className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
                    answer.grade === 'right'
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-emerald-500'
                  }`}
                >
                  I got it
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ grade: 'wrong' })}
                  className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
                    answer.grade === 'wrong'
                      ? 'border-red-600 bg-red-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-red-500'
                  }`}
                >
                  I missed it
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </article>
  )
}
