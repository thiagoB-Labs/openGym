// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest'
import { autoLang, effectiveLang } from './default-lang.js'
import { distUnitOf } from './distance.js'
import { fmtChatTimestamp, fmtDate, fmtNum, MONDAY, SUNDAY, weekStartOf } from './format.js'
import { lengthUnitOf } from './measurements.js'
import { setLang } from './i18n.js'
import { dateLocale } from './i18n-core.js'
import { freshState } from '../store/useStore.js'

describe('Brazilian defaults for new users', () => {
  afterEach(async () => {
    await setLang('en')
  })

  it('defaults new users to pt-BR regardless of browser language', () => {
    const s = freshState()
    expect(s.lang).toBe('pt-BR')
    expect(autoLang(s, {}, ['en-US', 'de-DE'])).toBe('pt-BR')
    expect(effectiveLang(s, {}, ['en-US', 'fr-FR'])).toBe('pt-BR')
  })

  it('preserves an explicit language choice for existing users', () => {
    const existing = { lang: 'en' }
    expect(effectiveLang(existing, {}, ['pt-BR'])).toBe('en')
  })

  it('sets Brazilian units and Sunday week start for new users', () => {
    const s = freshState()
    expect(s.unit).toBe('kg')
    expect(lengthUnitOf(s)).toBe('cm')
    expect(distUnitOf(s)).toBe('km')
    expect(weekStartOf(s)).toBe(SUNDAY)
    expect(SUNDAY).toBe(0)
  })

  it('preserves existing users custom units and week start', () => {
    const existing = { unit: 'lb', measureUnit: 'in', speedUnit: 'mph', weekStart: MONDAY }
    expect(existing.unit).toBe('lb')
    expect(lengthUnitOf(existing)).toBe('in')
    expect(distUnitOf(existing)).toBe('mi')
    expect(weekStartOf(existing)).toBe(MONDAY)
  })

  it('formats numbers with decimal comma, dates as dd/mm/yyyy (or dd/mm in current year), and time in 24h under pt-BR', async () => {
    await setLang('en')
    const enDate = fmtDate('2026-12-04', false, true)
    expect(enDate).not.toBe('04/12/2026')

    await setLang('pt-BR')
    expect(fmtNum(82.5)).toBe('82,5')
    expect(dateLocale()).toBe('pt-BR')
    expect(fmtDate('2026-12-04')).toBe('04/12')
    expect(fmtDate('2026-12-04', false, true)).toBe('04/12/2026')
    expect(fmtDate('2026-12-04', true)).toBe('sex., 04/12')
    expect(fmtDate('2026-12-04', true, true)).toBe('sex., 04/12/2026')
    const ts = new Date(2026, 11, 4, 14, 30, 0).getTime()
    expect(fmtChatTimestamp(ts, ts)).toBe('14:30')
  })
})
