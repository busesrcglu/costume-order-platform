import { RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

// Admin'deki zengin metin alanlarını (Lexical) siteye basar. Stiller globals.css > .rich-text
export function RichText({ data, className = '' }: { data: unknown; className?: string }) {
  if (!data || typeof data !== 'object') return null
  return (
    <LexicalRichText data={data as SerializedEditorState} className={`rich-text ${className}`} />
  )
}
