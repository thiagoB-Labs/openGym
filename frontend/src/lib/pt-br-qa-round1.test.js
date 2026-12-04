// @vitest-environment happy-dom
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fmtDate, clockTimeLabel } from './format.js'
import { t, tn } from './i18n-core.js'
import { setLang } from './i18n.js'

const source = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')

describe('PR #1 QA round 1', () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 11, 4, 12)) })
  afterEach(async () => { vi.useRealTimers(); await setLang('en') })

  it('adds the year to a pt-BR date only outside the current year', async () => {
    await setLang('pt-BR')
    expect(fmtDate('2026-12-04')).toBe('04/12')
    expect(fmtDate('2025-12-04')).toBe('04/12/2025')
    expect(fmtDate('2025-12-04', true)).toBe('qui., 04/12/2025')
  })

  it('leaves other languages as they were', async () => {
    await setLang('en')
    expect(fmtDate('2025-12-04')).not.toMatch(/2025|\//)
    expect(clockTimeLabel()).toBe('Time')
    expect(t('1Y')).toBe('1Y')
    expect(tn('{0} PR', '{0} PRs', 1)).toBe('1 PR')
    await setLang('de')
    expect(clockTimeLabel()).toBe('Zeit')
  })

  it('uses the Brazilian terms', async () => {
    await setLang('pt-BR')
    expect(clockTimeLabel()).toBe('Hora')
    expect(t('Time')).toBe('Tempo')
    expect(t('1Y')).toBe('1A')
    expect(t('PR')).toBe('Recorde')
    expect(tn('{0} PR', '{0} PRs', 1)).toBe('1 recorde')
    expect(tn('{0} PR', '{0} PRs', 2)).toBe('2 recordes')
  })

  it('has no hardcoded 1Y or PR text in the views', () => {
    for (const f of ['views/Stats.jsx', 'views/Measurements.jsx']) expect(source(f), f).not.toContain("label: '1Y'")
    expect(source('sheets.jsx')).not.toMatch(/\/>PR<\/span>|\{w\.prs\.length\} PR/)
  })
})
