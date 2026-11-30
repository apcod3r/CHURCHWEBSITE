import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import FocusPicker from './FocusPicker'

test('a click sets the focus point in percent; arrows move it', () => {
  const onChange = vi.fn()
  render(<FocusPicker image={{ url: '/a.jpg', focus_x: 50, focus_y: 50 }} label="Picha 1" onChange={onChange} />)
  const box = screen.getByRole('button', { name: 'Picha 1' })
  box.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 200, right: 400, bottom: 200, x: 0, y: 0, toJSON: () => ({}) })
  fireEvent.click(box, { clientX: 100, clientY: 150 })
  expect(onChange).toHaveBeenLastCalledWith({ url: '/a.jpg', focus_x: 25, focus_y: 75 })
  fireEvent.keyDown(box, { key: 'ArrowLeft' })
  expect(onChange).toHaveBeenLastCalledWith({ url: '/a.jpg', focus_x: 45, focus_y: 50 })
})
