import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { MemoryRouter } from 'react-router-dom'
import FluentSolverMock from '../fluentMock/FluentSolverMock'
import { describe, expect, it, vi } from 'vitest'
import { DialogStack } from '../fluentMock/components/DialogStack'
import { fluentMockLayout } from '../fluentMock/fluentLayoutData'
import { labelIn } from '../fluentMock/fluentLanguage'
import { createInitialFluentSimState, fluentSimReducer, type FluentSimState } from '../fluentMock/state/fluentSimState'
import { availableDialogTabs, dialogTabRows, isDialogControlVisible } from '../fluentMock/state/fluentDialogView'
import { dialogTabsByDialogId } from '../fluentMock/fluentTeachingExtras'
import { getGlobalSearchIndex } from '../search/globalSearchIndex'
import type { FluentMockDialog } from '../fluentMock/fluentTypes'

const { dialogs, allControls } = fluentMockLayout
const label = (term: string) => labelIn('en', term)
const initialState = createInitialFluentSimState()

function withControls(state: FluentSimState, values: Record<string, string | boolean>) {
  return Object.entries(values).reduce((current, [controlId, value]) =>
    fluentSimReducer(current, { type: 'SET_CONTROL_VALUE', controlId, value }), state)
}

const multiphysicsState = withControls({
  ...initialState,
  energyEnabled: true,
  radiationModel: 'Discrete Ordinates (DO)',
  speciesModel: 'Species Transport',
  dpmEnabled: true,
  multiphaseModel: 'Eulerian',
  wallFilmEnabled: true,
  batteryModel: 'NTGK Empirical Model',
}, {
  'dynamic-mesh-enable': true,
  'electric-potential-enable': true,
  'dynamic-mesh-zone-type': 'Rigid Body',
  'cell-zone-mesh-motion': true,
  'cell-zone-fluid-porous': true,
  'cell-zone-source-enable': true,
  'cell-zone-fixed-enable': true,
  'cell-zone-solid-mesh-motion': true,
  'cell-zone-solid-motion': true,
  'cell-zone-solid-source-enable': true,
  'cell-zone-solid-fixed-temp': true,
  'wall-film-phase-coupling': true,
  'dpm-unsteady-tracking': true,
  'dpm-breakup': true,
  'dpm-inj-evap': 'Multicomponent',
  'multiphase-eulerian-interface': 'Multi-Fluid VOF Model',
  'uds-count': '1',
})

const alternateStates = [
  withControls(multiphysicsState, { 'dynamic-mesh-zone-type': 'Deforming' }),
  withControls({ ...multiphysicsState, speciesModel: 'Composition PDF Transport' }, { 'species-pdf-transport': 'Lagrangian' }),
  { ...multiphysicsState, multiphaseModel: 'Volume of Fluid (VOF)', timeFormulation: 'transient', dpmInjections: { 'injection-1': 'surface' } } as const,
]

function WindowFixture({ dialog, state }: { dialog: FluentMockDialog; state: FluentSimState }) {
  const [tabId, setTabId] = useState<string>()
  const [open, setOpen] = useState(true)
  return <DialogStack dialogs={open ? [{ id: dialog.id, openerId: 'audit', x: 0, y: 0, tabId }] : []} dialogCatalog={dialogs}
    activeControlId="" simState={state} label={label}
    onInspect={vi.fn()} onButtonActivate={vi.fn()} onValueChange={vi.fn()} onApplyDialog={vi.fn()}
    onCloseTopDialog={() => setOpen(false)} onMoveDialog={vi.fn()} onSelectTab={(_, id) => setTabId(id)} onQuickOpenEnergy={vi.fn()} />
}

function dialogTargets(controls: typeof allControls) {
  return controls.filter(({ enabled }) => enabled).flatMap(({ dialogId, optionDialogs }) => [
    ...(dialogId ? [dialogId] : []), ...Object.values(optionDialogs ?? {}),
  ])
}

describe('Fluent Solution window audit', () => {
  it('traces every registered window from a workbench entry', () => {
    const reachable = new Set<string>()
    const queue = dialogTargets(allControls)
    const byId = new Map(dialogs.map((dialog) => [dialog.id, dialog]))
    while (queue.length) {
      const id = queue.pop()!
      if (reachable.has(id)) continue
      reachable.add(id)
      queue.push(...dialogTargets(byId.get(id)?.controls ?? []))
    }
    // The combined teaching panel predates the individual File commands and remains searchable.
    expect(dialogs.filter(({ id }) => !reachable.has(id)).map(({ id }) => id)).toEqual(['case-file-dialog'])
    expect(getGlobalSearchIndex().some(({ to }) => to === '/fluent-guide?locate=case-file-read')).toBe(true)
  })

  it.each(dialogs)('renders and closes $id with default models', (dialog) => {
    auditWindow(dialog, initialState)
  })

  it.each(dialogs)('audits every registered tab in $id with multiphysics enabled', (dialog) => {
    const covered = new Set(auditWindow(dialog, multiphysicsState))
    for (const state of alternateStates) {
      if (availableDialogTabs(dialog, state).some(({ id, disabled }) => !disabled && !covered.has(id))) {
        for (const id of auditWindow(dialog, state)) covered.add(id)
      }
    }
    expect([...covered].sort()).toEqual((dialogTabsByDialogId[dialog.id] ?? []).map(({ id }) => id).sort())
  })

  it('renders every solution ribbon group and its enabled commands', () => {
    const { container } = render(<MemoryRouter><FluentSolverMock /></MemoryRouter>)
    const tabs = within(screen.getByRole('navigation', { name: label('Command tabs') }))
    expect(tabs.getAllByRole('button')).toHaveLength(fluentMockLayout.ribbonTabs.length)
    for (const { label: title, groups } of fluentMockLayout.ribbonTabs) {
      const tab = tabs.getByRole('button', { name: label(title) })
      fireEvent.click(tab)
      expect(tab).toHaveAttribute('aria-pressed', 'true')
      const rendered = [...container.querySelectorAll<HTMLElement>('.fluent-ribbon-group')]
      expect(rendered).toHaveLength(groups.length)
      for (const [index, group] of groups.entries()) {
        expect(rendered[index].querySelector('.fluent-ribbon-group-label')).toHaveTextContent(label(group.id === 'ribbon-zone' ? 'Zones' : group.label))
        const expected = group.controls.filter((control) => isDialogControlVisible(control, { id: 'ribbon', controls: [] }, initialState))
        expect(rendered[index].querySelectorAll('button')).toHaveLength(expected.length)
        for (const control of expected) {
          const button = rendered[index].querySelector('button[data-fluent-control="' + control.id + '"]')
          expect(button, control.id).toBeVisible()
          if (control.enabled) expect(button).toBeEnabled()
          else expect(button).toBeDisabled()
        }
      }
    }
  })
})

function auditWindow(dialog: FluentMockDialog, state: FluentSimState) {
  const { unmount } = render(<WindowFixture dialog={dialog} state={state} />)
  const node = screen.getByRole('dialog', { name: label(dialog.title) })
  const view = within(node)
  expect(view.getByRole('button', { name: label('OK') })).toBeEnabled()
  const tabs = availableDialogTabs(dialog, state)
  const covered: string[] = []

  function checkFields(tabId?: string) {
    const rows = dialogTabRows(tabs, tabId)
    const active = rows.at(-1)?.active
    if (active?.id === 'thermal' && !state.energyEnabled) {
      expect(view.getByRole('button', { name: '前往开启 Energy 模型' })).toBeVisible()
      return
    }
    const expected = dialog.controls.filter((control) =>
      (!active || active.groups.includes(control.group) || dialog.sharedGroups?.includes(control.group)) &&
      isDialogControlVisible(control, dialog, state))
    for (const control of expected) {
      expect(node.querySelector('[data-fluent-control="' + control.id + '"]'), control.id).toBeVisible()
    }
    if (tabId && active) {
      const panel = view.getByRole('tabpanel')
      expect(panel).toHaveAttribute('aria-labelledby', dialog.id + '-tab-' + active.id)
      const inPanel = expected.filter(({ group }) => !dialog.sharedGroups?.includes(group))
      expect(inPanel.length, dialog.id + ' / ' + active.id).toBeGreaterThan(0)
    }
  }

  function checkTabs(parentId?: string) {
    for (const { id, disabled } of tabs.filter((tab) => tab.parentId === parentId)) {
      const tab = document.getElementById(dialog.id + '-tab-' + id)
      if (disabled) {
        expect(tab, id).toBeDisabled()
        continue
      }
      expect(tab, id).toBeEnabled()
      fireEvent.click(tab!)
      expect(tab).toHaveAttribute('aria-selected', 'true')
      covered.push(id)
      checkFields(id)
      checkTabs(id)
    }
  }

  checkFields()
  if (view.queryAllByRole('tab').length) checkTabs()
  else if (dialog.id === 'species-model-dialog' && tabs.length === 1) covered.push(tabs[0].id)
  fireEvent.click(view.getByRole('button', { name: label('Close') + ' ' + label(dialog.title) }))
  expect(node).not.toBeInTheDocument()
  unmount()
  return covered
}
