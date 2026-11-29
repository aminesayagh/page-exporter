export type Live = { $route: string } | { $use: string; from: string }   // stays live
export type Ref = { $import: string; from: string }                      // function or component
export interface Section { id: string; category?: string; wrapper?: { tag: string; class?: string }; children?: Section[]; [prop: string]: any }
export interface PageDef {
  path: string; name: string; alias?: string[]
  seo?: { title?: string | Live; description?: string | Live }
  sections?: Section[] | (() => Promise<Section[]>)
  variants?: { by: { $use: string; from: string }; layouts: Record<string, Section[]> }
  children?: PageDef[]
}
