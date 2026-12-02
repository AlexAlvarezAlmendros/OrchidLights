/**
 * @vitest-environment jsdom
 *
 * The kiosk a browser keeps by itself: the flag in the address, the PIN on
 * this device, fullscreen where there is one. jsdom because all three are the
 * browser's own objects, and stubbing them in node would test the stubs.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enterBrowserKiosk, kioskInLocation, leaveBrowserKiosk } from './kiosk'

beforeEach(() => {
  window.localStorage.clear()
  window.history.replaceState(null, '', '/')
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('the kiosk in the address', () => {
  it('reads the flag from the query and from the hash route', () => {
    expect(kioskInLocation()).toBe(false)

    window.history.replaceState(null, '', '/?kiosk=1')
    expect(kioskInLocation()).toBe(true)

    // The desktop shell loads `#/vc?kiosk=1`: the flag lives in the hash.
    window.history.replaceState(null, '', '/#/vc?kiosk=1')
    expect(kioskInLocation()).toBe(true)

    window.history.replaceState(null, '', '/?kiosk=0')
    expect(kioskInLocation()).toBe(false)
  })
})

describe('closing the door from the page', () => {
  it('writes the flag into the address, so a reboot comes back as a kiosk', () => {
    window.history.replaceState(null, '', '/#/vc')
    enterBrowserKiosk('2468')

    expect(kioskInLocation()).toBe(true)
    // The route the operator was on survives the flag.
    expect(window.location.hash).toBe('#/vc')
  })

  it('asks for fullscreen, and a browser that refuses still gets the kiosk', async () => {
    const refuse = vi.fn().mockRejectedValue(new Error('not allowed'))
    Object.defineProperty(document.documentElement, 'requestFullscreen', {
      value: refuse,
      configurable: true,
    })

    expect(() => enterBrowserKiosk('')).not.toThrow()
    expect(refuse).toHaveBeenCalled()
    expect(kioskInLocation()).toBe(true)
  })
})

describe('opening it again', () => {
  it('takes only the PIN chosen on the way in', () => {
    enterBrowserKiosk('2468')

    expect(leaveBrowserKiosk('1357')).toBe(false)
    expect(kioskInLocation()).toBe(true)

    expect(leaveBrowserKiosk('2468')).toBe(true)
    expect(kioskInLocation()).toBe(false)
  })

  it('an empty PIN is a door anybody opens, by confirming the empty field', () => {
    enterBrowserKiosk('')
    expect(leaveBrowserKiosk('')).toBe(true)
  })

  it('takes the flag out of the hash route as well', () => {
    window.history.replaceState(null, '', '/#/vc?kiosk=1')
    enterBrowserKiosk('1')
    expect(leaveBrowserKiosk('1')).toBe(true)

    expect(kioskInLocation()).toBe(false)
    expect(window.location.hash).toBe('#/vc')
  })

  it('a kiosk that came by address alone has no PIN here, and stays shut', () => {
    // Whoever set the tablet up typed the address; this page never closed
    // the door, so it has nothing to open it with.
    window.history.replaceState(null, '', '/?kiosk=1')
    expect(leaveBrowserKiosk('')).toBe(false)
    expect(leaveBrowserKiosk('2468')).toBe(false)
    expect(kioskInLocation()).toBe(true)
  })

  it('leaving once forgets the PIN: the next kiosk needs its own', () => {
    enterBrowserKiosk('2468')
    leaveBrowserKiosk('2468')
    window.history.replaceState(null, '', '/?kiosk=1')

    expect(leaveBrowserKiosk('2468')).toBe(false)
  })
})
