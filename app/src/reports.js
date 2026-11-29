// "Report a problem": learners can flag a wrong or unclear question.
// There is no server yet, so reports are kept in this browser. The team can
// copy them from Settings > Your data (for example during a test session).

const STORAGE_KEY = 'reports-v1'

export function loadReports() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? []
  } catch {
    return []
  }
}

export function addReport(report) {
  const reports = [...loadReports(), { ...report, date: new Date().toISOString() }]
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports))
}

export function clearReports() {
  localStorage.removeItem(STORAGE_KEY)
}
