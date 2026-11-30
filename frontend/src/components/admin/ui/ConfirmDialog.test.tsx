import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import ConfirmDialog from './ConfirmDialog'

test('ConfirmDialog calls onConfirm only from the labelled button', async () => {
  const onConfirm = vi.fn()
  const onCancel = vi.fn()
  const user = userEvent.setup()
  render(<ConfirmDialog open title="Ondoa habari hii?" body="Itaondoka kwenye tovuti."
    confirmLabel="Ndiyo, ondoa" cancelLabel="Ghairi" onConfirm={onConfirm} onCancel={onCancel} tone="danger" />)
  expect(screen.getByRole('dialog', { name: 'Ondoa habari hii?' })).toBeInTheDocument()
  await user.click(screen.getByText('Itaondoka kwenye tovuti.'))
  expect(onConfirm).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Ghairi' }))
  expect(onCancel).toHaveBeenCalledTimes(1)
  expect(onConfirm).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Ndiyo, ondoa' }))
  expect(onConfirm).toHaveBeenCalledTimes(1)
})
