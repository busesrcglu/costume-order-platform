'use client'

import { MAX_LINE_QUANTITY } from '@/lib/limits'

type Props = {
  id: string
  value: number
  onChange: (value: number) => void
  /** Ekran okuyucu için: "3-4 Yaş" */
  label: string
  /** 0'a inebilir mi? Sepette en az 1 olur (silmek için ayrı düğme var). */
  min?: number
}

const clamp = (n: number, min: number) => Math.max(min, Math.min(MAX_LINE_QUANTITY, Math.floor(n)))

// "− [ 12 ] +" adet seçici. Telefonda rakam klavyesi açılır; elle yazılan değer sınırlar içinde tutulur.
export function QuantityStepper({ id, value, onChange, label, min = 0 }: Props) {
  const set = (n: number) => onChange(clamp(Number.isFinite(n) ? n : min, min))

  return (
    <div className="flex w-fit items-center rounded-full border border-line">
      <button
        type="button"
        onClick={() => set(value - 1)}
        disabled={value <= min}
        aria-label={`${label} adedini azalt`}
        className="flex size-10 items-center justify-center rounded-full text-[18px] hover:bg-pearl disabled:text-line disabled:hover:bg-transparent"
      >
        −
      </button>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        aria-label={`${label} adet`}
        value={value === 0 ? '' : String(value)}
        placeholder="0"
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, '')
          // Sepette kutu boşaltılırken satır silinmesin; boşken en küçük değeri kullan
          set(digits === '' ? min : Number(digits))
        }}
        onFocus={(e) => e.currentTarget.select()}
        className="w-12 bg-transparent text-center text-[16px] tabular-nums placeholder:text-muted focus:outline-none"
      />
      <button
        type="button"
        onClick={() => set(value + 1)}
        disabled={value >= MAX_LINE_QUANTITY}
        aria-label={`${label} adedini artır`}
        className="flex size-10 items-center justify-center rounded-full text-[18px] hover:bg-pearl disabled:text-line"
      >
        +
      </button>
    </div>
  )
}
