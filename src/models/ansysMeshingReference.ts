export interface AnsysMeshingReference {
  id: string
  title: string
  zh: string
  detail: string
  en: string
  target: string
  figure?: 'methods' | 'inflation' | 'quality' | 'contacts'
  troubleshooting?: boolean
}
