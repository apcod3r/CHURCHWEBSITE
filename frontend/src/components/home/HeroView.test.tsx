import { screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderWithProviders } from '../../test/renderWithProviders'
import HeroView from './HeroView'

const hero = { church_name_sw: 'Kanisa Letu', tagline_sw: 'Karibu', subtitle_sw: 'Maelezo', text_position: 'right', bg_images: [] }

test('text is placed by text_position', () => {
  renderWithProviders(<HeroView hero={hero} lang="sw" />)
  const block = document.querySelector('[data-position]') as HTMLElement
  expect(block.dataset.position).toBe('right')
  expect(block.className).toContain('text-right')
  expect(screen.getByText('Kanisa Letu')).toBeInTheDocument()
})

test('left is the look the site has always had', () => {
  renderWithProviders(<HeroView hero={{ ...hero, text_position: undefined }} lang="sw" />)
  const block = document.querySelector('[data-position]') as HTMLElement
  expect(block.dataset.position).toBe('left')
  expect(block.className).not.toContain('text-right')
  expect(block.className).not.toContain('text-center')
})

test('a cleared line or button is not shown', () => {
  renderWithProviders(<HeroView hero={{ ...hero, tagline_sw: '', btn2_label_sw: '', btn1_label_sw: 'Huduma' }} lang="sw" />)
  expect(screen.queryByText('Karibu')).not.toBeInTheDocument()
  expect(screen.getAllByRole('link').map((a) => a.textContent)).toEqual(['Huduma'])
})
