import type { Access, FieldAccess } from 'payload'

/** Herkes (site ziyaretçileri dahil) */
export const anyone: Access = () => true

/** Sadece admin paneline giriş yapmış yöneticiler */
export const authenticated: Access = ({ req }) => Boolean(req.user)

export const authenticatedField: FieldAccess = ({ req }) => Boolean(req.user)

/**
 * Ziyaretçiler sadece "Sitede göster" işaretli kayıtları görür,
 * yöneticiler hepsini görür.
 */
export const activeOrAuthenticated: Access = ({ req }) => {
  if (req.user) return true
  return { isActive: { equals: true } }
}
