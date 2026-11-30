import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { preview, toPlainText } from './richText'
import RichTextView from '../components/common/RichTextView'

test('formatted text shows its formatting, and entities read normally', () => {
  render(<RichTextView html={'<p>Upendo <strong>na</strong> huruma &amp; amani</p>'} />)
  expect(screen.getByText('na').tagName).toBe('STRONG')
  expect(screen.getByText(/huruma & amani/)).toBeInTheDocument()
})

test('plain text keeps its line breaks', () => {
  const { container } = render(<RichTextView html={'Aya ya kwanza\n\nAya ya pili'} />)
  const el = container.firstElementChild as HTMLElement
  expect(el.className).toContain('whitespace-pre-line')
  expect(el.textContent).toBe('Aya ya kwanza\n\nAya ya pili')
})

test('a preview has no tags and is cut with an ellipsis only when long', () => {
  expect(toPlainText('<p>Habari <em>njema</em> &amp; amani</p>')).toBe('Habari njema & amani')
  expect(preview('<p>Fupi</p>', 20)).toBe('Fupi')
  expect(preview('<p>' + 'a'.repeat(30) + '</p>', 10)).toBe('a'.repeat(10) + '...')
})
