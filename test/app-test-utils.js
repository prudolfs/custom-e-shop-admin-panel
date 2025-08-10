import React from 'react'
import { Router } from 'react-router-dom'
import { createMemoryHistory } from 'history'
import { render as rtlRender } from '@testing-library/react'

export function render(ui, options = {}) {
  const history = createMemoryHistory({
    initialEntries: [options.route || '/'],
  })

  return rtlRender(<Router history={history}>{ui}</Router>, options)
}

export * from '@testing-library/react'
