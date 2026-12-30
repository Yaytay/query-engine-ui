/**
 * @vitest-environment jsdom
 */
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import Help from './Help'
import { components } from './Query-Engine-Schema'

const docs = {
  name: 'docs',
  path: '',
  type: 'dir',
  children: [
    {
      name: 'guides',
      path: 'guides',
      type: 'dir',
      children: [
        {
          name: 'Intro.html',
          path: 'guides/Intro.html',
          type: 'file',
          title: 'Guide intro',
          children: null,
        },
      ],
    },
    {
      name: 'Introduction.html',
      path: 'Introduction.html',
      type: 'file',
      title: 'Introduction',
      children: null,
    },
  ],
} as components['schemas']['DocDir']

function renderHelp() {
  return render(
    <MemoryRouter initialEntries={['/ui/help']}>
      <Routes>
        <Route path='/ui/help' element={<Help docs={docs} baseUrl='http://docs.test/' />} />
        <Route path='/ui/help/:stub' element={<Help docs={docs} baseUrl='http://docs.test/' />} />
        <Route path='/ui/help/:parent/:stub' element={<Help docs={docs} baseUrl='http://docs.test/' />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('Help docs tree', () => {
  afterEach(() => {
    cleanup()
  })

  it('does not load a folder path as a document', async () => {
    const user = userEvent.setup()
    renderHelp()

    const frame = document.querySelector('iframe')
    expect(frame?.getAttribute('src')).toBe('http://docs.test/api/docs/Introduction.html')

    await user.click(screen.getByText('guides'))

    expect(document.querySelector('iframe')?.getAttribute('src')).toBe(
      'http://docs.test/api/docs/Introduction.html',
    )
  })

  it('still opens a document when its name is clicked', async () => {
    const user = userEvent.setup()
    renderHelp()

    await user.click(screen.getByText('Introduction'))

    expect(document.querySelector('iframe')?.getAttribute('src')).toBe(
      'http://docs.test/api/docs/Introduction.html',
    )

    await user.click(screen.getByTestId('FolderIcon'))
    await user.click(screen.getByText('Guide intro'))

    expect(document.querySelector('iframe')?.getAttribute('src')).toBe(
      'http://docs.test/api/docs/guides/Intro.html',
    )
  })
})
