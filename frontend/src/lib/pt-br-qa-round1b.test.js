// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { passkeyDay } from '../components/Passkeys.jsx'
import { fmtWhen } from './audit.js'
import { setLang } from './i18n.js'
import { t } from './i18n-core.js'
import { paperDate } from './print-doc.js'

const NOW = new Date(2026, 11, 4, 12)
const at = (y, m, d) => new Date(y, m - 1, d, 14, 30)

describe('pt-BR: remaining dates and gym check-in', () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(NOW) })
  afterEach(async () => { vi.useRealTimers(); await setLang('en') })

  it('writes printed, activity-log and passkey dates in digits', async () => {
    await setLang('pt-BR')
    expect(paperDate('2026-10-15')).toBe('15/10')
    expect(paperDate('2025-10-15')).toBe('15/10/2025')
    expect(paperDate('nonsense')).toBe('nonsense')
    expect(fmtWhen(at(2026, 10, 15).getTime(), NOW.getTime())).toBe('15/10 14:30')
    expect(fmtWhen(at(2025, 10, 15).getTime(), NOW.getTime())).toBe('15/10/2025 14:30')
    expect(passkeyDay(at(2026, 10, 15).toISOString())).toBe('15/10')
    expect(passkeyDay(at(2025, 10, 15).toISOString())).toBe('15/10/2025')
  })

  it('leaves English as it was', async () => {
    await setLang('en')
    expect(paperDate('2025-10-15')).toMatch(/Oct.*2025|2025.*Oct/)
    expect(fmtWhen(at(2025, 10, 15).getTime(), NOW.getTime())).toContain('Oct')
    expect(passkeyDay(at(2025, 10, 15).toISOString())).toMatch(/Oct/)
  })

  it('calls the gym check-in an entry, and keeps the daily one', async () => {
    await setLang('pt-BR')
    expect(t('Check in')).toBe('Entrada na academia')
    expect(t('Gym check-in')).toBe('Entrada na academia')
    expect(t('Just check in')).toBe('Só registrar entrada')
    expect(t('Arrive here, tap a check-in sticker or start a workout here, and openGym uses this gym’s plates, dumbbells and bars.')).toContain('adesivo de entrada')
    expect(t('Daily check-in')).toBe('Registro do dia')
  })
})
