import {it,expect} from 'vitest'
import {catalog,settingsOf,visible} from '../knowledge/installedThermal'
import {propertyTokens,blockCallbacks} from '../knowledge/blockProperties'
import raw from './simscapeVisibility.json?raw'

// Native MaskVisibilities collected in independent R2026a model copies.
// Each case encodes (selector index, option index) pairs and a hexadecimal
// bitset in parameter order followed by initial target order.
const cases:Record<string,[number[],string][]>=JSON.parse(raw)
it('replays 4720 R2026a field visibility observations across 195 physical blocks',()=>{
  expect(Object.keys(cases)).toHaveLength(195)
  let count=0
  for(const b of catalog.blocks){
    if(b.id.startsWith('utility.'))continue
    const keys=[...b.params,...b.states].map(r=>r[0])
    const selectors=b.params.filter(p=>p[5].length).map(p=>({key:p[0],values:p[5].map(c=>c[0])}))
    selectors.push({key:'ComponentPath',values:['liquid','vapor']})
    for(const [changes,mask] of cases[b.id]){
      const draft:Record<string,string>={}
      for(let i=0;i<changes.length;i+=2){
        const field=selectors[changes[i]]
        draft[field.key]=field.values[changes[i+1]]
      }
      const v=settingsOf(b,draft)
      let result=0n
      keys.forEach((key,i)=>{if(visible(b,key,v))result|=1n<<BigInt(i)})
      expect(result.toString(16),b.name+' '+JSON.stringify(draft)).toBe(mask)
      count++
    }
  }
  expect(count).toBe(4720)
})
it('provides per-block annotation tokens and distinct utility callbacks',()=>{
  for(const b of catalog.blocks){
    const tokens=propertyTokens(b)
    expect(tokens).toContain('%<Name>')
    expect(tokens).toContain('%<Tag>')
    expect(new Set(tokens).size).toBe(tokens.length)
    const callbacks=blockCallbacks(b)
    expect(callbacks).toHaveLength(b.id.startsWith('utility.')?23:21)
    expect(callbacks.includes('DeleteChildFcn')).toBe(b.id.startsWith('utility.'))
    expect(callbacks.includes('SCDConfigFcn')).toBe(b.id.startsWith('utility.'))
  }
})
