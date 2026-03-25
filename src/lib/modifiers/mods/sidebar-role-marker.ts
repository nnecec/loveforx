import type { PageModifier } from '../types'

const MARKER_ATTR = 'data-loveforx-id'
const MANAGED_ATTR = 'data-loveforx-role-marker'

function applyRoleMarker(element: Element) {
  const role = element.getAttribute('role')?.trim()
  const parent = element.parentElement

  if (!role || !parent) return

  parent.setAttribute(MARKER_ATTR, role)
  parent.setAttribute(MANAGED_ATTR, 'true')
}

function cleanupRoleMarkers() {
  document
    .querySelectorAll<HTMLElement>(`[${MANAGED_ATTR}="true"]`)
    .forEach(element => {
      element.removeAttribute(MARKER_ATTR)
      element.removeAttribute(MANAGED_ATTR)
    })
}

export const sidebarRoleMarker: PageModifier = {
  id: 'sidebar-role-marker',
  name: 'Sidebar Role Marker',
  description: '为 sidebar 内带 role 的节点父级补充 data-loveforx-id 标记。',
  selector: {
    target: '[role]',
    container: '[data-testid="sidebarColumn"]',
  },
  mount: element => {
    applyRoleMarker(element)
  },
  destroy: () => {
    cleanupRoleMarkers()
  },
}
