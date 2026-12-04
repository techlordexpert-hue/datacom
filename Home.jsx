import { useState, useEffect } from 'react'
import { quizzes, megaQuiz } from '../data/quizzes.js'
import { loadSettings, saveSettings, loadBest } from '../utils/helpers.js'

const LIMITS = [
  { value: 0, label: 'All' },
  { value: 10, label: '10' },
  { value: 20, label: '20' },
  { value: 30, label: '30' },
  { value: 50, label: '50' },
]

function Segmented({ label, value, onChange, options }) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-xl border border-slate-300 bg-white p-1">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            value === o.value ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function QuizCard({ quiz, best, featured, onStart }) {
  const written = quiz.questions.filter((q) => q.type === 'short').length
  const objective = quiz.questions.length - written
  return (
    <section
      className={`flex flex-col rounded-2xl border p-5 ${
        featured ? 'border-blue-300 bg-blue-50/50' : 'border-slate-200 bg-white'
      }`}
    >
      <h2 className="text-lg font-semibold leading-snug text-slate-900">{quiz.title}</h2>
      <p className="mt-1 text-sm leading-relaxed text-slate-600">{quiz.description}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {quiz.tags.map((t) => (
          <span key={t} className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs text-slate-600">
            {t}
          </span>
        ))}
      </div>
      <p className="mt-4 text-sm text-slate-700">
        <span className="font-semibold text-slate-900">{quiz.questions.length} questions</span>
        {written > 0 ? `: ${objective} objective and ${written} written` : ''}
      </p>
      {best !== undefined ? <p className="mt-1 text-xs text-slate-500">Best score on this device: {best}%</p> : null}
      <div className="mt-auto pt-5">
        <button
          type="button"
          onClick={() => onStart(quiz)}
          className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
        >
          Start quiz
        </button>
      </div>
    </section>
  )
}

export default function Home({ onStart }) {
  const [settings, setSettings] = useState(loadSettings)
  const best = loadBest()

  useEffect(() => {
    saveSettings(settings)
  }, [settings])

  const set = (key, value) => setSettings((s) => ({ ...s, [key]: value }))

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-200">
        <div className="mx-auto max-w-5xl px-4 py-10">
          <p className="text-sm font-medium text-blue-700">ICTW 353</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Data communication and networking quizzes
          </h1>
          <p className="mt-3 max-w-2xl leading-relaxed text-slate-600">
            Practise with past papers, your mid-sem attempt and the review questions. Pick a module, choose how you
            want to be graded, and start.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <section className="rounded-2xl border border-slate-200 p-5" aria-label="Quiz settings">
          <h2 className="text-base font-semibold text-slate-900">Quiz settings</h2>
          <div className="mt-4 grid gap-5 md:grid-cols-3">
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Grading</p>
              <Segmented
                label="Grading mode"
                value={settings.mode}
                onChange={(v) => set('mode', v)}
                options={[
                  { value: 'instant', label: 'Instant feedback' },
                  { value: 'exam', label: 'Exam mode' },
                ]}
              />
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                {settings.mode === 'instant'
                  ? 'See the right answer and explanation right after each question.'
                  : 'No feedback until you finish, then everything is graded at once.'}
              </p>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Questions per quiz</p>
              <Segmented
                label="Number of questions"
                value={settings.limit}
                onChange={(v) => set('limit', v)}
                options={LIMITS}
              />
              <p className="mt-2 text-xs text-slate-500">Applies to every quiz below.</p>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Order</p>
              <Segmented
                label="Question order"
                value={settings.shuffle}
                onChange={(v) => set('shuffle', v)}
                options={[
                  { value: false, label: 'As in the paper' },
                  { value: true, label: 'Shuffled' },
                ]}
              />
              <p className="mt-2 text-xs text-slate-500">With a limit set, shuffling picks a random selection.</p>
            </div>
          </div>
        </section>

        <div className="mt-6">
          <QuizCard quiz={megaQuiz} best={best[megaQuiz.id]} featured onStart={(q) => onStart(q, settings)} />
        </div>

        <h2 className="mb-4 mt-10 text-xl font-semibold text-slate-900">Modules</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz) => (
            <QuizCard key={quiz.id} quiz={quiz} best={best[quiz.id]} onStart={(q) => onStart(q, settings)} />
          ))}
        </div>

        <footer className="mt-12 border-t border-slate-200 pt-6 text-sm leading-relaxed text-slate-500">
          Answers were taken from the answer keys in your files where they exist. Unmarked questions were solved from
          standard networking principles, so check anything surprising against your lecture notes.
        </footer>
      </main>
    </div>
  )
}
