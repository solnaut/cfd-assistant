import annotation from './simscape26/annotations.json'
import type { InstalledBlock } from '../models/installedThermal'

export const propertyTabs = [['General','常规'],['Block Annotation','模块注解'],['Callbacks','回调']] as const
export const propertyHelp:Record<string,string> = {
  General:'描述用于记录用途和假设。Tag 是查找模块用的标记。优先级与执行顺序影响调度，无法覆盖模型本身的数据依赖。物理网络里的温度先后变化由模型方程决定。',
  'Block Annotation':'选择左侧属性标记并点击 >> 插入。例如 %<Name> 在原版中显示模块名，%<Tag> 表示常规页里填写的标记。保留百分号与尖括号。',
  Callbacks:'原版在对应事件发生时调用所填的 MATLAB 语句。这里仅保存本次练习的文本，不执行代码。切换事件时，各事件的内容独立保留。',
  InitFcn:'初始化时调用。常用于准备模型初始化需要的数据。不要把它当作每个时间步的控制逻辑。',
  StartFcn:'仿真开始时调用。适用于初始化记录流程，和初始化阶段执行的 InitFcn 时机不同。',
  StopFcn:'仿真停止时调用，例如整理记录的数据。网页不会调用 MATLAB。',
  OpenFcn:'用户打开模块时调用。原版中自定义打开行为可能改变双击模块时出现的窗口。',
  CloseFcn:'关闭模块时调用。与关闭整个模型时的 ModelCloseFcn 分开设置。',
  PreSaveFcn:'保存前调用，可用于保存前的检查。',PostSaveFcn:'保存后调用，例如记录刚完成的保存操作。',
  PauseFcn:'暂停仿真时调用。',ContinueFcn:'从暂停状态继续仿真时调用。',
  CopyFcn:'复制模块时调用。',MoveFcn:'移动模块时调用。',NameChangeFcn:'模块名称发生变化时调用。',
  DeleteFcn:'删除模块时调用。',LoadFcn:'加载模块时调用。',ModelCloseFcn:'模块所在模型关闭时调用。',
  PreDeleteFcn:'删除前调用。',UndoDeleteFcn:'撤销删除、恢复模块时调用。',PreCopyFcn:'复制前调用。',
  ParentCloseFcn:'关闭模块所在的父系统时调用。',ClipboardFcn:'与模块剪贴板操作关联。',DestroyFcn:'销毁模块对象时调用。',
}

export const blockCallbacks=(b:InstalledBlock)=>b.id.startsWith('utility.') ? annotation.utilityCallbacks : annotation.callbacks

// Reconstruct the per-block property list from the local dialog schema.
export function propertyTokens(b:InstalledBlock) {
  const keys=new Set(annotation.common)
  for(const [k] of b.params)for(const suffix of ['','_unit','_conf'])keys.add(k+suffix)
  for(const [k] of b.states)for(const suffix of ['','_unit','_specify','_priority','_nominal_specify','_nominal_value','_nominal_unit'])keys.add(k+suffix)
  const changes:Record<string,string[][]>=annotation.adjustments
  const [add,remove]=changes[b.id]??[[],[]]
  for(const key of add)keys.add(key)
  for(const key of remove)keys.delete(key)
  return Array.from(keys).sort().map(key=>'%<'+key+'>')
}
