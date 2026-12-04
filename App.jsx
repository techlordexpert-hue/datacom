import { useState, useCallback } from 'react'
import Home from './components/Home.jsx'
import Quiz from './components/Quiz.jsx'
import Results from './components/Results.jsx'
import { shuffle, summarize, getStatus, saveBest } from './utils/helpers.js'

export default function App() {
  const [screen, setScreen] = useState('home')
  const [session, setSession] = useState(null)
  const [answers, setAnswers] = useState({})

  const begin = (quiz, questions, mode) => {
    setSession({ quiz, questions, mode })
    setAnswers({})
    setScreen('quiz')
    window.scrollTo(0, 0)
  }

  const handleStart = (quiz, settings) => {
    let qs = settings.shuffle ? shuffle(quiz.questions) : quiz.questions.slice()
    if (settings.limit > 0 && settings.limit < qs.length) qs = qs.slice(0, settings.limit)
    begin(quiz, qs, settings.mode)
  }

  const setAnswer = useCallback((id, patch) => {
    setAnswers((prev) => ({ ...prev, [id]: { ...(prev[id] || {}), ...patch } }))
  }, [])

  const handleFinish = () => {
    saveBest(session.quiz.id, summarize(session.questions, answers).percent)
    setScreen('results')
    window.scrollTo(0, 0)
  }

  const goHome = () => {
    setScreen('home')
    setSession(null)
    setAnswers({})
    window.scrollTo(0, 0)
  }

  const retry = () => begin(session.quiz, session.questions, session.mode)

  const retryMissed = () => {
    const missed = session.questions.filter((q) => getStatus(q, answers[q.id]) !== 'correct')
    if (missed.length) begin(session.quiz, missed, session.mode)
  }

  if (screen === 'quiz' && session) {
    return (
      <Quiz
        key={session.quiz.id + session.questions.length + session.mode}
        session={session}
        answers={answers}
        setAnswer={setAnswer}
        onFinish={handleFinish}
        onExit={goHome}
      />
    )
  }

  if (screen === 'results' && session) {
    return (
      <Results
        session={session}
        answers={answers}
        setAnswer={setAnswer}
        onHome={goHome}
        onRetry={retry}
        onRetryMissed={retryMissed}
      />
    )
  }

  return <Home onStart={handleStart} />
}
