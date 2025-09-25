import { getJson } from "./http"

export type DictionaryEntry = {
  phonetics: any
  word: string
  meanings: { partOfSpeech: string; definitions: { definition: string }[] }[]
}

export async function fetchWord(word: string) {
  const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`
  return getJson<DictionaryEntry[]>(url) // trả về mảng
}
