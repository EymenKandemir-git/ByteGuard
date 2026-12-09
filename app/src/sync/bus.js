// A tiny link between log-out (AuthProvider) and the cloud sync (CloudSync):
// before logging out, flush() sends any progress that is not saved yet.
let handler = null
export const setFlush = (fn) => {
  handler = fn
}
export const flush = () => (handler ? handler() : Promise.resolve())
