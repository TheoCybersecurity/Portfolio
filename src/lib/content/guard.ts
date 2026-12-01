import type { NextRequest } from 'next/server'
import { getClientIp, isAdminIp } from '@/lib/admin'

/**
 * Accès à l'éditeur : IP d'administration, et pour les écritures, requête émise par le site lui-même.
 * L'en-tête X-Edit ne peut pas être posé par un formulaire d'un autre site, et Origin doit être celle du site :
 * une page malveillante ouverte depuis la maison ne peut donc rien modifier.
 */
export function canEdit(req: NextRequest, write: boolean): boolean {
  if (!isAdminIp(getClientIp(req.headers))) return false
  if (!write) return true
  if (req.headers.get('x-edit') !== '1') return false
  try {
    return new URL(req.headers.get('origin') ?? '').host === req.headers.get('host')
  } catch {
    return false
  }
}
