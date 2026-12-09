import { it, expect, describe, vi } from 'vite-plus/test'
import { CannotBecomeEqualError, computed, effect, signal, when, whenEqual } from '../src/index.ts'
import { sleep } from './utils.ts'

describe('when', () => {
  it('should resolve when the condition is true', async () => {
    let promise = vi.fn(() => when(() => true))

    void promise()
    await sleep(1)
    expect(promise).toHaveResolved()
  })

  it('should resolve when the condition become true', async () => {
    let ready = signal(false)
    let promise = vi.fn(() => when(() => ready.get() === true))

    void promise()
    await sleep(1)
    expect(promise).not.toHaveResolved()
    ready.set(true)
    await sleep(1)
    expect(promise).toHaveResolved()
  })
})

describe('whenEqual', () => {
  it('should resolve when not-reactive values are equal', async () => {
    let promise = vi.fn(() => whenEqual('a' as any, 'a' as any))

    void promise()
    await sleep(1)
    expect(promise).toHaveResolved()
  })

  it('should reject when not-reactive values are not equal', async () => {
    await expect(whenEqual('a', 'b')).rejects.toThrow(CannotBecomeEqualError)
  })

  it('should resolve when the values become true', async () => {
    let ready = signal(false)
    let promise = vi.fn(() => whenEqual(ready, true))

    void promise()
    await sleep(1)
    expect(promise).not.toHaveResolved()
    ready.set(true)
    await sleep(1)
    expect(promise).toHaveResolved()
  })
})

describe('Object.is equality', () => {
  it('should resolve whenEqual with NaN signals', async () => {
    let left = signal(Number.NaN)
    let right = signal(Number.NaN)

    let promise = vi.fn(() => whenEqual(left, right))

    void promise()
    await sleep(1)
    expect(promise).toHaveResolved()
  })

  it('should not retrigger effects when a signal is set to NaN again', () => {
    let value = signal(Number.NaN)
    let count = 0

    effect(() => {
      value.get()
      ++count
    })

    expect(count).toBe(1)
    value.set(Number.NaN)
    expect(count).toBe(1)
  })

  it('should not retrigger effects when a computed returns NaN again', () => {
    let base = signal(0)
    let derived = computed(() => Number.NaN / base.get())
    let count = 0

    effect(() => {
      derived.get()
      ++count
    })

    expect(count).toBe(1)
    base.set(1)
    expect(count).toBe(1)
  })
})
