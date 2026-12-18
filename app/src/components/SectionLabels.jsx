// Clean sequential "Section 001", "Section 002", ... top-right labels on every box.
// Toggle anytime with Ctrl+Shift+L or in Profile > Developer options.
import { useEffect, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router'

const STORAGE_KEY = 'bg-section-labels'
const listeners = new Set()

function read() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

let enabled = read()

export function toggleSectionLabels(next) {
  enabled = typeof next === 'boolean' ? next : !enabled
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off')
  } catch {
    // ignore storage errors
  }
  for (const listener of listeners) listener()
}

export function useSectionLabels() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => enabled,
  )
}

if (typeof window !== 'undefined') {
  window.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'l') {
      event.preventDefault()
      toggleSectionLabels()
    }
  })
}

const BOX_SELECTOR = [
  'aside .rounded-2xl.bg-card',
  'main .rounded-2xl.bg-card',
  'main .rounded-2xl.bg-white',
  'main section[aria-labelledby^="unit-"]',
].join(', ')

function clearNumbers() {
  document.querySelectorAll('[data-sec-num]').forEach((el) => el.removeAttribute('data-sec-num'))
}

function applyNumbers() {
  clearNumbers()
  const candidates = [...document.querySelectorAll(BOX_SELECTOR)]
  let count = 0
  for (const el of candidates) {
    if (el.offsetParent === null) continue // skip hidden elements
    if (el.parentElement?.closest('[data-sec-num]')) continue // never double-label nested boxes
    count += 1
    el.setAttribute('data-sec-num', `Section ${String(count).padStart(3, '0')}`)
  }
}

export default function SectionNumberer() {
  const show = useSectionLabels()
  const { pathname } = useLocation()

  useEffect(() => {
    if (!show) {
      clearNumbers()
      return
    }
    let raf = 0
    const schedule = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(applyNumbers)
    }
    schedule()
    const observer = new MutationObserver(schedule)
    observer.observe(document.body, { childList: true, subtree: true })
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      clearNumbers()
    }
  }, [show, pathname])

  return null
}
