import p2024 from './ictw353-2024.json'
import p2022 from './ictw353-2022.json'
import p2023 from './ictw353-2023.json'
import midsem from './midsem-2024.json'
import review from './networking-review.json'

const META = [
  {
    id: 'ictw353-2024',
    short: 'Exam 2023/24',
    title: 'End-of-semester exam 2023/2024',
    description: 'April 2024 paper: 50 multiple-choice questions plus the Section B essays.',
    tags: ['OSI model', 'IP addressing', 'Transmission media', 'Topologies', 'Connecting devices'],
    data: p2024,
  },
  {
    id: 'ictw353-2022',
    short: 'Exam 2021/22',
    title: 'End-of-semester exam 2021/2022',
    description: 'Cisco-style questions on subnetting, DHCP, switching and VLANs, plus the essays.',
    tags: ['Subnetting', 'TCP/IP vs OSI', 'DHCP', 'VLANs', 'Backups'],
    data: p2022,
  },
  {
    id: 'ictw353-2023',
    short: 'Exam 2022/23',
    title: 'End-of-semester exam 2022/2023',
    description: 'Guided and unguided media, signals, layers and devices, plus the essays.',
    tags: ['Transmission media', 'Signals', 'Propagation', 'OSI layers', 'Hybrid topology'],
    data: p2023,
  },
  {
    id: 'midsem-2024',
    short: 'Mid-sem 2024',
    title: 'Mid-semester exam (Vclass attempt review)',
    description: 'The 30 quiz questions from your 1 March 2024 attempt, with the portal answer key.',
    tags: ['Network types', 'Fiber optics', 'Noise', 'Topologies', 'Bandwidth'],
    data: midsem,
  },
  {
    id: 'networking-review',
    short: 'Review questions',
    title: 'Networking review questions',
    description: 'Chapters 1 to 4 review and exam questions, subnetting practice and IP addressing basics.',
    tags: ['Network models', 'OSI & protocols', 'Cabling', 'Ethernet standards', 'Subnetting'],
    data: review,
  },
]

const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

function prepare(meta) {
  const questions = meta.data.map((raw, i) => {
    const type = !raw.options ? 'short' : Array.isArray(raw.answer) ? 'multi' : 'mcq'
    return {
      ...raw,
      type,
      id: `${meta.id}-${i + 1}`,
      number: i + 1,
      source: meta.id,
      sourceLabel: meta.short,
      explanation: raw.explanation || '',
    }
  })
  return {
    id: meta.id,
    title: meta.title,
    description: meta.description,
    tags: meta.tags,
    questions,
  }
}

export const quizzes = META.map(prepare)

function dedupeKey(q) {
  if (q.key) return `key:${q.key}`
  if (q.type === 'short') return norm(q.q)
  const answers = (Array.isArray(q.answer) ? q.answer : [q.answer])
    .map((i) => norm(q.options[i]))
    .sort()
    .join('|')
  return `${norm(q.q)}::${answers}`
}

const seen = new Set()
const megaQuestions = []
quizzes.forEach((quiz) => {
  quiz.questions.forEach((q) => {
    const k = dedupeKey(q)
    if (!seen.has(k)) {
      seen.add(k)
      megaQuestions.push(q)
    }
  })
})

export const megaQuiz = {
  id: 'mega',
  title: 'Combined mega quiz',
  description: 'Every question from all five files in one pool. Questions that repeat across papers appear once.',
  tags: ['All topics'],
  questions: megaQuestions,
}

export const totalRaw = quizzes.reduce((n, q) => n + q.questions.length, 0)
