import { expect, test } from 'vitest'
import { focusFromPoint, nudgeFocus, overlayAngle, textPosition } from './hero'

test('a point on the photo becomes a focus in percent', () => {
  expect(focusFromPoint(100, 150, 400, 200)).toEqual({ focus_x: 25, focus_y: 75 })
  expect(focusFromPoint(-5, 900, 400, 200)).toEqual({ focus_x: 0, focus_y: 100 })
})

test('arrow keys move the focus by 5 and stay inside the photo', () => {
  const img = { url: '/a.jpg', focus_x: 50, focus_y: 98 }
  expect(nudgeFocus(img, 'ArrowRight')).toEqual({ ...img, focus_x: 55 })
  expect(nudgeFocus(img, 'ArrowDown')).toEqual({ ...img, focus_y: 100 })
  expect(nudgeFocus(img, 'Enter')).toBeNull()
})

test('unknown positions fall back to left; right text darkens from the right', () => {
  expect(textPosition('right')).toBe('right')
  expect(textPosition('middle')).toBe('left')
  expect(overlayAngle('left')).toBe(135)
  expect(overlayAngle('right')).toBe(225)
})
