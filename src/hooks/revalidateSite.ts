import { revalidatePath } from 'next/cache'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  RequestContext,
} from 'payload'

/**
 * Admin'de kayıt yapınca sitenin önbelleğini anında yeniler.
 *
 * Ürün, kategori, yaş grubu ve site ayarları menüde, duyuru şeridinde ve ürün listelerinde
 * birlikte kullanıldığı için tek tek sayfa seçmek yerine bütün siteyi yeniliyoruz
 * (`revalidatePath('/', 'layout')`). Site küçük; bu en güvenli ve en basit yol.
 *
 * Seed gibi Next dışında çalışan betiklerde `context.disableRevalidate: true` verilir.
 */
function revalidateSite(context: RequestContext) {
  if (context.disableRevalidate) return
  try {
    revalidatePath('/', 'layout')
    // sitemap.xml site layout'unun dışında; ayrıca yenilenmeli
    revalidatePath('/sitemap.xml')
  } catch (err) {
    // Next isteği dışında (ör. `payload run` betiği) çağrılırsa Next hata fırlatır; kaydı engellemesin.
    console.warn('[revalidate] Site önbelleği yenilenemedi:', (err as Error).message)
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook = ({ doc, context }) => {
  revalidateSite(context)
  return doc
}

export const revalidateAfterDelete: CollectionAfterDeleteHook = ({ doc, context }) => {
  revalidateSite(context)
  return doc
}

export const revalidateGlobalAfterChange: GlobalAfterChangeHook = ({ doc, context }) => {
  revalidateSite(context)
  return doc
}

/** Koleksiyona eklenecek hazır hook seti. */
export const revalidateHooks = {
  afterChange: [revalidateAfterChange],
  afterDelete: [revalidateAfterDelete],
}
