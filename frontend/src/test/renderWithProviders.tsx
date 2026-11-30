import type { ReactElement } from 'react'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { HelmetProvider } from 'react-helmet-async'
import i18n from '../i18n'
import { UndoProvider } from '../lib/undo'

export interface RenderOptions {
  route?: string
  lang?: 'sw' | 'en'
}

export function renderWithProviders(ui: ReactElement, opts: RenderOptions = {}) {
  const { route = '/', lang = 'sw' } = opts
  void i18n.changeLanguage(lang)
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const result = render(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[route]}><UndoProvider>{ui}</UndoProvider></MemoryRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  )
  return { ...result, queryClient }
}
