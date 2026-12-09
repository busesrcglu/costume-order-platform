'use client'

import type { DefaultCellComponentProps } from 'payload'

import { toast, useAuth, useConfig } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

type Props = DefaultCellComponentProps & {
  /** Silme onayında gösterilecek ek uyarı (örn. siparişlerde "İptal" önerisi) */
  deleteHint?: string
}

// Liste tablosunun son kolonu: "Düzenle" ve "Sil". Sil iki adımlıdır (önce onay sorar).
// Toplu silme ve toplu düzenleme Payload'ın kendi seçim çubuğundan yapılmaya devam eder.
export function RowActions({ rowData, collectionSlug, deleteHint }: Props) {
  const { config } = useConfig()
  const { user } = useAuth()
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)

  const id = rowData?.id as string | number | undefined
  if (id === undefined) return null

  const { admin, api } = config.routes
  const editHref = `${admin}/collections/${collectionSlug}/${id}`
  // Yönetici kendi hesabını listeden silemesin (oturumu kapanır, panele giremez)
  const canDelete = !(collectionSlug === 'users' && user?.id === id)

  async function remove() {
    setBusy(true)
    try {
      const res = await fetch(`${config.serverURL}${api}/${collectionSlug}/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (!res.ok) throw new Error(String(res.status))
      toast.success('Silindi.')
      router.refresh()
    } catch {
      toast.error('Silinemedi. Sayfayı yenileyip tekrar deneyin.')
      setBusy(false)
      setConfirming(false)
    }
  }

  if (confirming) {
    return (
      <span className="ks-rowactions ks-rowactions--confirm" role="group" aria-label="Silmeyi onayla">
        <span className="ks-rowactions__question">
          Silinsin mi? Geri alınamaz.{deleteHint ? ` ${deleteHint}` : ''}
        </span>
        <button type="button" className="ks-rowbtn ks-rowbtn--danger" onClick={remove} disabled={busy}>
          {busy ? 'Siliniyor…' : 'Evet, sil'}
        </button>
        <button type="button" className="ks-rowbtn" onClick={() => setConfirming(false)} disabled={busy}>
          Vazgeç
        </button>
      </span>
    )
  }

  return (
    <span className="ks-rowactions">
      <a href={editHref} className="ks-rowbtn">
        Düzenle
      </a>
      {canDelete && (
        <button type="button" className="ks-rowbtn ks-rowbtn--danger-ghost" onClick={() => setConfirming(true)}>
          Sil
        </button>
      )}
    </span>
  )
}
