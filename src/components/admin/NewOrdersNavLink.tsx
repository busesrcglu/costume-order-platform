'use client'

import { useConfig } from '@payloadcms/ui'
import Link from 'next/link'
import { useEffect, useState } from 'react'

// Sol menünün en üstünde "Yeni siparişler" rozeti. Dakikada bir ve sekmeye dönülünce güncellenir.
export function NewOrdersNavLink() {
  const { config } = useConfig()
  const [count, setCount] = useState<number | null>(null)
  const api = config.routes.api
  const admin = config.routes.admin

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const res = await fetch(`${api}/orders/count?where[status][equals]=yeni`, { credentials: 'include' })
        if (!res.ok) return
        const json = (await res.json()) as { totalDocs?: number }
        if (!cancelled) setCount(json.totalDocs ?? 0)
      } catch {
        // Ağ hatasında rozeti olduğu gibi bırak
      }
    }
    void load()
    const timer = setInterval(load, 60_000)
    const onFocus = () => void load()
    window.addEventListener('focus', onFocus)
    return () => {
      cancelled = true
      clearInterval(timer)
      window.removeEventListener('focus', onFocus)
    }
  }, [api])

  return (
    <Link href={`${admin}/collections/orders?where[status][equals]=yeni`} className="ks-navnew">
      <span>Yeni siparişler</span>
      {count !== null && (
        <span className={`ks-navnew__badge ${count > 0 ? 'has-new' : ''}`} aria-label={`${count} yeni sipariş`}>
          {count}
        </span>
      )}
    </Link>
  )
}
