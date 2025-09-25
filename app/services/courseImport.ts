import { fetchWord } from "./dictionary"

/** ---- Types ---- */
export type DictionaryEntry = {
  word: string
  meanings?: Array<{
    partOfSpeech?: string
    definitions?: Array<{ definition?: string }>
  }>
}

export type Question = {
  id: string
  prompt: string
  options: string[]
  answer: number
  tips?: string
}

/** ---- Utils ---- */
function fisherYates<T>(arr: T[]) {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function ensureUnique(arr: string[]) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const set = new Set(arr.map((s) => s.toLowerCase().trim()))
  // giữ nguyên chữ cái gốc của phần tử đầu tiên
  const result: string[] = []
  for (const s of arr) {
    const key = s.toLowerCase().trim()
    if (!result.some((x) => x.toLowerCase().trim() === key)) result.push(s)
  }
  return result
}

/** ---- Distractors (phương án sai) ---- */
function pickDistractors(correct: string) {
  // Có thể thay bằng API Datamuse/Wordnik để lấy từ gần nghĩa.
  const pool = [
    "apple",
    "banana",
    "orange",
    "grape",
    "table",
    "house",
    "music",
    "weather",
    "computer",
    "water",
    "book",
    "school",
  ]
  const base = pool.filter((w) => w.toLowerCase() !== correct.toLowerCase())
  // Đảm bảo có ít nhất 3 distractors (nếu thiếu sẽ lặp pool)
  const extended = [...base]
  while (extended.length < 3) extended.push(...base)
  return fisherYates(extended).slice(0, 3)
}

/** ---- Transformers ---- */
export function entryToQuestion(entry: DictionaryEntry): Question | null {
  const def = entry?.meanings?.[0]?.definitions?.[0]?.definition
  const correct = entry?.word
  if (!def || !correct) return null

  // options: correct + 3 distractors (unique + shuffle)
  const distractors = pickDistractors(correct)
  const rawOpts = [correct, ...distractors]
  const uniqueOpts = ensureUnique(rawOpts).slice(0, 4)
  const options = fisherYates(uniqueOpts)

  // Nếu (rất hiếm) uniqueOpts < 4 thì bổ sung từ “filler”
  while (options.length < 4) options.push(`option_${options.length + 1}`)

  const answer = options.findIndex((x) => x.toLowerCase() === correct.toLowerCase())

  return {
    id: `q_${correct}_${Date.now()}`,
    prompt: `Từ nào khớp định nghĩa: “${def}”?`,
    options,
    answer: Math.max(0, answer),
    tips: `Ghi nhớ: ${correct}`,
  }
}

/** ---- Builders ---- */
export async function buildLessonFromWords(words: string[]) {
  // fetch song song cho nhanh, bỏ qua từ lỗi
  const settled = await Promise.allSettled(words.map((w) => fetchWord(w)))
  const questions: Question[] = []

  for (const s of settled) {
    if (s.status === "fulfilled") {
      const entries = s.value as DictionaryEntry[]
      const q = entries?.[0] ? entryToQuestion(entries[0]) : null
      if (q) questions.push(q)
    }
  }

  return {
    id: `l_${Date.now()}`,
    title: `Vocabulary: ${words[0]}…`,
    icon: "📚",
    minutes: "5–7p",
    locked: false,
    crown: 0,
    questions,
  }
}

export async function buildCourse(slug: string, title: string, lessonsInput: string[][]) {
  const settled = await Promise.allSettled(lessonsInput.map((ws) => buildLessonFromWords(ws)))
  const lessons = settled
    .filter(
      (s): s is PromiseFulfilledResult<Awaited<ReturnType<typeof buildLessonFromWords>>> =>
        s.status === "fulfilled",
    )
    .map((s) => s.value)
    .filter((l) => l.questions.length > 0)

  return { id: `c_${Date.now()}`, slug, title, lessons }
}
