// The learner's preferences (sound, animations, reading, shields).
// Kept apart from progress, so "Reset progress" doesn't wipe preferences.
// Saved in the browser like everything else.

import { createContext, useContext, useEffect, useState } from 'react'

const STORAGE_KEY = 'settings-v1'

export const TEXT_SIZES = { normal: '100%', large: '112.5%', xlarge: '125%' }
export const LINE_SPACINGS = ['normal', 'relaxed', 'loose'] // blueprint #87: line-spacing control

const DEFAULTS = {
  // The blueprint says: sound off by default (people may be in class or on a bus).
  // Onboarding asks, and it's one tap to change.
  sound: false,
  motion: 'system', // 'system' = follow the device's "reduce motion" setting, or 'on' / 'off'
  textSize: 'normal',
  readableFont: false, // OpenDyslexic, a font designed for readers with dyslexia
  lineSpacing: 'normal',
  dataSaver: false, // blueprint #88: no animations, confetti or sounds, for slow or metered connections
  unlimitedShields: false, // accessibility: mistakes never stop a lesson
}

function load() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) }
  } catch {
    return DEFAULTS
  }
}

const SettingsContext = createContext(null)

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(load)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    const root = document.documentElement
    root.style.fontSize = TEXT_SIZES[settings.textSize] ?? '100%'
    root.classList.toggle('readable-font', settings.readableFont)
    for (const spacing of LINE_SPACINGS) root.classList.toggle(`spacing-${spacing}`, settings.lineSpacing === spacing)
    root.classList.toggle('no-motion', reducedMotion(settings))
  }, [settings])

  const update = (changes) => setSettings((current) => ({ ...current, ...changes }))
  // Data saver also keeps the app quiet (no sound downloads or playback).
  const value = { ...settings, sound: settings.sound && !settings.dataSaver, update }
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  return useContext(SettingsContext)
}

// True when animations should be skipped.
export function reducedMotion(settings) {
  if (settings.dataSaver || settings.motion === 'off') return true
  if (settings.motion === 'on') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
