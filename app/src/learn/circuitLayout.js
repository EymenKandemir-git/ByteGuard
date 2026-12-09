// Where each chip sits on the circuit board, worked out from its position in
// the unit, so a unit can have any number of steps.
export const STEP_X = 240 // distance between two chips
export const START_X = 145 // centre of the first chip
export const ROW_Y = [96, 194] // chips go up and down, like son.html
export const BOARD_H = 290

export const boardWidth = (n) => START_X + Math.max(0, n - 1) * STEP_X + 155
export const layoutNodes = (steps) => steps.map((step, i) => ({ ...step, x: START_X + i * STEP_X, y: ROW_Y[i % 2] }))

// A circuit-board line from one chip to the next: straight, diagonal, straight.
// "pads" are the two small solder dots at the bends.
export function tracePath(a, b) {
  const midX = (a.x + b.x) / 2
  const bend = Math.abs(b.y - a.y) / 2
  const p1 = midX - bend
  const p2 = midX + bend
  return { d: `M ${a.x} ${a.y} L ${p1} ${a.y} L ${p2} ${b.y} L ${b.x} ${b.y}`, pads: [[p1, a.y], [p2, b.y]] }
}
