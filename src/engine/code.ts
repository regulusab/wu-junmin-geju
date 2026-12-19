import { findCity } from '../data/cities'
import type { Gender } from './constants'

export type ParsedCode = {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  gender: Gender
  place: string
  name?: string
  longitude: number
  raw: string
}

export function parseBirthCode(raw: string, fallbackLongitude?: number): ParsedCode {
  const text = raw.trim()
  const parts = text.split('-')
  if (parts.length < 4) {
    throw new Error('命造代碼格式須為：年月日-時分-性別-出生地-姓名')
  }
  const [datePart, timePart, genderPart, placePart, ...nameParts] = parts
  if (!/^\d{8}$/.test(datePart)) throw new Error('年月日須為八位數字，例如 19620715')
  if (!/^\d{4}$/.test(timePart)) throw new Error('時分須為四位數字，例如 0030')
  if (genderPart !== '男' && genderPart !== '女') throw new Error('性別須為男或女')
  if (!placePart) throw new Error('出生地不可空白')

  const year = Number(datePart.slice(0, 4))
  const month = Number(datePart.slice(4, 6))
  const day = Number(datePart.slice(6, 8))
  const hour = Number(timePart.slice(0, 2))
  const minute = Number(timePart.slice(2, 4))
  const city = findCity(placePart)
  const longitude = city?.longitude ?? fallbackLongitude
  if (longitude === undefined || !Number.isFinite(longitude)) {
    throw new Error(`無法辨識出生地「${placePart}」，請改選城市或輸入經度`)
  }

  return {
    year,
    month,
    day,
    hour,
    minute,
    gender: genderPart,
    place: city?.name ?? placePart,
    name: nameParts.join('-').trim() || undefined,
    longitude,
    raw: text,
  }
}
