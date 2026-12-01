import { slugify, type Field } from './schema'

const MAX_TEXT = 6000
const MAX_ITEMS = 200

/** Lien autorisé : http(s), mailto, tel, ancre ou chemin du site (jamais javascript:, data:, ni « //hôte »). */
export function isSafeUrl(v: string): boolean {
  if (/[\u0000- \\]/.test(v)) return false
  return /^(https?:\/\/[^/]|mailto:|tel:|#)/i.test(v) || /^\/(?!\/)/.test(v)
}

const isPath = (v: string, ext: RegExp) => /^(\/(?!\/)|https:\/\/)/.test(v) && !/[\u0000- \\"'<>]|\.\./.test(v) && ext.test(v)
const IMAGE_EXT = /\.(png|jpe?g|webp|gif|svg)$/i
const PDF_EXT = /\.pdf$/i

type Obj = Record<string, unknown>

/** Reconstruit l'objet à partir du seul schéma (clés inconnues ignorées) et relève les erreurs. */
export function validateFields(fields: Field[], input: unknown, path = ''): { value: Obj; errors: string[] } {
  const src: Obj = input && typeof input === 'object' && !Array.isArray(input) ? (input as Obj) : {}
  const value: Obj = {}
  const errors: string[] = []
  const at = (f: Field) => (path ? `${path} › ${f.label}` : f.label)

  for (const f of fields) {
    const raw = src[f.key]
    switch (f.kind) {
      case 'lines':
      case 'paragraphs': {
        const arr = Array.isArray(raw) ? raw : []
        if (arr.length > MAX_ITEMS) errors.push(`${at(f)} : trop d’éléments`)
        value[f.key] = arr
          .slice(0, MAX_ITEMS)
          .filter((x): x is string => typeof x === 'string')
          .map((x) => x.trim().slice(0, MAX_TEXT))
          .filter(Boolean)
        break
      }
      case 'list': {
        const arr = Array.isArray(raw) ? raw : []
        if (arr.length > MAX_ITEMS) errors.push(`${at(f)} : trop d’éléments`)
        const items = arr.slice(0, MAX_ITEMS).map((item, i) => {
          const name = f.itemTitle && item && typeof item === 'object' ? (item as Obj)[f.itemTitle] : null
          const r = validateFields(f.fields ?? [], item, `${at(f)} › ${typeof name === 'string' && name ? name : `n° ${i + 1}`}`)
          errors.push(...r.errors)
          return r.value
        })
        for (const k of f.fields ?? []) {
          if (k.kind !== 'id' && k.kind !== 'slug') continue
          const seen = new Set<string>()
          items.forEach((item) => {
            let v = typeof item[k.key] === 'string' ? (item[k.key] as string) : ''
            if (!v) v = slugify(String((f.itemTitle && item[f.itemTitle]) || '')) || 'element'
            if (seen.has(v)) {
              if (k.kind === 'slug') errors.push(`${at(f)} : l’adresse « ${v} » est utilisée deux fois`)
              else for (let n = 2; seen.has(v); n++) v = `${v.replace(/-\d+$/, '')}-${n}`
            }
            seen.add(v)
            item[k.key] = v
          })
        }
        if (items.length > 0 || f.key !== 'obtentions') value[f.key] = items
        break
      }
      case 'month': {
        const v = typeof raw === 'string' ? raw : ''
        if (!v) {
          if (f.required) errors.push(`${at(f)} : obligatoire`)
          value[f.key] = null
        } else if (/^\d{4}-(0[1-9]|1[0-2])-01$/.test(v)) value[f.key] = v
        else errors.push(`${at(f)} : date incorrecte`)
        break
      }
      case 'id':
      case 'slug': {
        const v = typeof raw === 'string' ? slugify(raw) : ''
        if (v) value[f.key] = v
        break
      }
      default: {
        const v = typeof raw === 'string' ? raw.trim() : ''
        if (!v) {
          if (f.required) errors.push(`${at(f)} : obligatoire`)
          break
        }
        if (v.length > MAX_TEXT) errors.push(`${at(f)} : texte trop long`)
        else if (f.kind === 'select' && !f.options?.some((o) => o.value === v)) errors.push(`${at(f)} : choix inconnu`)
        else if (f.kind === 'url' && !isSafeUrl(v)) errors.push(`${at(f)} : lien non valide (https://, mailto:, / ou #)`)
        else if (f.kind === 'image' && !isPath(v, IMAGE_EXT)) errors.push(`${at(f)} : image non valide`)
        else if (f.kind === 'pdf' && !isPath(v, PDF_EXT)) errors.push(`${at(f)} : PDF non valide`)
        else value[f.key] = v
      }
    }
  }
  return { value, errors }
}
