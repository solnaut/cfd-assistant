import { createContext, useContext } from 'react'
import { labels } from '../knowledge/matlabInterface'

export const ChineseInterface = createContext(false)
export function useLabel() {
  const chinese = useContext(ChineseInterface)
  return (name: string, fallback = name) => chinese ? labels[name] ?? fallback : name
}
