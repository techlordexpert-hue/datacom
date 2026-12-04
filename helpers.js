export const letter = (i) => String.fromCharCode(65 + i)

export function shuffle(arr) {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = a[i]
    a[i] = a[j]
    a[j] = tmp
  }
  return a
}

/** Returns 'correct' | 'wrong' | 'unanswered' for one question. */
export function getStatus(q, a) {
  if (!a) return 'unanswered'
  if (q.type === 'short') {
    if (a.grade === 'right') return 'correct'
    if (a.grade === 'wrong') return 'wrong'
    return 'unanswered'
  }
  if (q.type === 'multi') {
    const sel = a.sel || []
    if (!sel.length) return 'unanswered'
    const ok = sel.length === q.answer.length && q.answer.every((x) => sel.includes(x))
    return ok ? 'correct' : 'wrong'
  }
  if (a.sel === undefined || a.sel === null) return 'unanswered'
  return a.sel === q.answer ? 'correct' : 'wrong'
}

/** True when the person has interacted with a question in any way. */
export function isTouched(q, a) {
  if (!a) return false
  if (q.type === 'short') return Boolean((a.text && a.text.trim()) || a.grade || a.revealed)
  if (q.type === 'multi') return Boolean(a.sel && a.sel.length)
  return a.sel !== undefined && a.sel !== null
}

export function summarize(questions, answers) {
  const statuses = {}
  let correct = 0
  let wrong = 0
  let unanswered = 0
  questions.forEach((q) => {
    const s = getStatus(q, answers[q.id])
    statuses[q.id] = s
    if (s === 'correct') correct++
    else if (s === 'wrong') wrong++
    else unanswered++
  })
  const total = questions.length
  return {
    statuses,
    correct,
    wrong,
    unanswered,
    total,
    percent: total ? Math.round((correct / total) * 100) : 0,
  }
}

/** State of option i when reviewing: 'correct' | 'missed' | 'wrong' | 'idle'. */
export function reviewState(q, a, i) {
  const picked = q.type === 'multi' ? (a && a.sel) || [] : [a ? a.sel : undefined]
  const isSel = picked.includes(i)
  const isCorrect = q.type === 'multi' ? q.answer.includes(i) : q.answer === i
  if (isCorrect) return isSel ? 'correct' : 'missed'
  return isSel ? 'wrong' : 'idle'
}

const SETTINGS_KEY = 'ictw353-quiz-settings'
const BEST_KEY = 'ictw353-quiz-best'
export const DEFAULT_SETTINGS = { mode: 'instant', shuffle: false, limit: 0 }

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS
  } catch (e) {
    return DEFAULT_SETTINGS
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  } catch (e) {
    /* storage unavailable: ignore */
  }
}

export function loadBest() {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY) || '{}')
  } catch (e) {
    return {}
  }
}

export function saveBest(id, percent) {
  try {
    const best = loadBest()
    if (best[id] === undefined || percent > best[id]) {
      best[id] = percent
      localStorage.setItem(BEST_KEY, JSON.stringify(best))
    }
  } catch (e) {
    /* storage unavailable: ignore */
  }
}
