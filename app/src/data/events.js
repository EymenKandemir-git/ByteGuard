// Monthly themed events (curriculum: "Monthly themed challenge with a
// limited-time badge"). Earn the goal in XP between the start and end date
// to win the event badge. Text: events.<id>.title / .text, badge: profile.badges.<badge>.
// Dates are in the learner's own time zone, written as YYYY-MM-DD.
export const EVENTS = [
  { id: 'scamSeason2026', start: '2026-11-23', end: '2026-12-31', goal: 600, icon: 'Gift', badge: 'eventScamSeason' },
  { id: 'passwordMonth2027', start: '2027-01-01', end: '2027-01-31', goal: 500, icon: 'KeyRound', badge: 'eventPasswordMonth' },
  { id: 'phishingFeb2027', start: '2027-02-01', end: '2027-02-28', goal: 500, icon: 'Fish', badge: 'eventPhishingMonth' },
]

// XP earned inside the event's dates (from the daily XP history).
export function eventXp(event, history = {}) {
  return Object.entries(history)
    .filter(([day]) => day >= event.start && day <= event.end)
    .reduce((sum, [, xp]) => sum + xp, 0)
}

// The event running today, or null.
export function activeEvent(today) {
  return EVENTS.find((event) => today >= event.start && today <= event.end) ?? null
}
