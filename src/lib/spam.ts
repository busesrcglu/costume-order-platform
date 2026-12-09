// Üçüncü taraf servis kullanmadan basit spam koruması (KVKK: captcha servisine veri gitmesin).

/** Form bundan kısa sürede gönderildiyse bot kabul edilir. */
export const MIN_FILL_MS = 3000

/** Honeypot ve doldurma süresi kontrolü. Sorun yoksa null, varsa sebebi döner (sadece log için). */
export function spamReason(input: { website?: string; startedAt: number }, now = Date.now()): string | null {
  if (input.website && input.website.trim() !== '') return 'honeypot'
  const elapsed = now - input.startedAt
  if (!Number.isFinite(elapsed) || elapsed < MIN_FILL_MS) return 'too-fast'
  // Bir günden eski form zamanı da şüpheli (elle uydurulmuş değer)
  if (elapsed > 24 * 60 * 60 * 1000) return 'stale'
  return null
}

/**
 * Bellek içi kayan pencere sınırı. Sunucu yeniden başlayınca sıfırlanır; IP veritabanına yazılmaz.
 * Tek sunucu (VPS) için yeterli.
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const hits = new Map<string, number[]>()

  const recent = (key: string, now: number) => (hits.get(key) ?? []).filter((t) => now - t < windowMs)

  return {
    /** Sınır dolmuşsa false döner. Kaydetmez. */
    check(key: string, now = Date.now()): boolean {
      return recent(key, now).length < limit
    },
    /** Başarılı bir isteği kaydeder. */
    record(key: string, now = Date.now()) {
      const list = recent(key, now)
      list.push(now)
      hits.set(key, list)
      // Bellek şişmesin: arada bir eski kayıtları temizle
      if (hits.size > 5000) {
        for (const [k] of hits) if (recent(k, now).length === 0) hits.delete(k)
      }
    },
  }
}

/** IP başına 10 dakikada en fazla 5 sipariş */
export const orderRateLimiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 })
