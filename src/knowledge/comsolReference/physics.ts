import { couplingOptions, physicsGroups } from '../../comsolMock/comsolDialogData'
import { comsolSlug, type ComsolReferenceEntry } from '../../models/comsolReference'

export const physicsEntries: ComsolReferenceEntry[] = [
  ...Object.entries(physicsGroups).flatMap(([group, interfaces]) => interfaces.map(([title, variables]) => ({
    path: 'physics/' + comsolSlug(title), title, zh: '依变量 · ' + variables,
    summary: '在 Add Physics → ' + group + ' 中选择此接口，检查因变量 ' + variables + ' 和参与求解的几何选择。',
    en: 'In ' + group + ', check the selected regions and dependent variables (' + variables + ').', target: 'dialog:physics',
  }))),
  ...couplingOptions.map(([title, variables, interfaces]): ComsolReferenceEntry => ({
    path: 'coupling/' + comsolSlug(title), title, zh: '多物理场耦合',
    summary: '耦合传递关系为 ' + variables + '。检查 ' + interfaces.join(' 和 ') + ' 的域选择是否匹配。',
    en: 'Inspect variable transfer ' + variables + ' and confirm domain coverage for ' + interfaces.join(' and ') + '.',
    target: 'dialog:multiphysics', figure: 'coupling',
  })),
  { path: 'physics/joule-heating-section', title: 'Busbar Joule heating cross-section', zh: '母排焦耳热截面', summary: '电流流过铜排和钛螺栓时产生电阻损耗，热量通过固体导热分布到外表面，再传给环境。', en: 'Electrical losses generate heat inside the copper and titanium. Conduction redistributes it before surface cooling.', target: 'node:emh', figure: 'heating' },
]
