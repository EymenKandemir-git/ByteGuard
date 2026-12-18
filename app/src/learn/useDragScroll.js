// Drag the board sideways with the mouse. Touch screens keep their own scrolling.
//
// Fixes a bug in son.html: there, letting go of the mouse reset "was this a
// drag?" before the click arrived, so dragging and letting go over a chip
// still opened it. Here the answer is kept until the next press.
import { useRef } from 'react'

export function useDragScroll() {
  const ref = useRef(null)
  const drag = useRef({ active: false, startX: 0, startLeft: 0, moved: false })

  const bind = {
    onPointerDown(event) {
      if (event.pointerType !== 'mouse' || event.button !== 0) {
        drag.current.moved = false
        return
      }
      drag.current = { active: true, startX: event.clientX, startLeft: ref.current.scrollLeft, moved: false }
    },
    onPointerMove(event) {
      const d = drag.current
      if (!d.active) return
      const dx = event.clientX - d.startX
      if (Math.abs(dx) > 5) d.moved = true
      if (d.moved) ref.current.scrollLeft = d.startLeft - dx
    },
    onPointerUp() {
      drag.current.active = false
      // Reset after the synchronous click event fires so mouse-drag clicks stay
      // suppressed, while subsequent keyboard Enter/Space activation works.
      setTimeout(() => {
        drag.current.moved = false
      }, 0)
    },
    onPointerLeave() {
      drag.current.active = false
      drag.current.moved = false
    },
  }

  return { ref, bind, wasDragged: () => drag.current.moved }
}
