import { minimumProgress } from '@/lib/cartItems'
import { formatPriceShort } from '@/lib/format'

// "5.000 TL'ye 1.250 TL kaldı" ilerleme çubuğu.
export function MinimumProgress({ total, minOrderTotal }: { total: number; minOrderTotal: number }) {
  const { remaining, percent, reached } = minimumProgress(total, minOrderTotal)
  return (
    <div>
      <p className="text-[14px]" aria-live="polite">
        {reached ? (
          <span className="font-semibold text-ink">Minimum sipariş tutarına ulaştınız.</span>
        ) : (
          <>
            {formatPriceShort(minOrderTotal)}&apos;ye{' '}
            <strong className="font-semibold">{formatPriceShort(Math.ceil(remaining))}</strong> kaldı
          </>
        )}
      </p>
      <div
        role="progressbar"
        aria-label="Minimum sipariş tutarı"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-2 h-2 overflow-hidden rounded-full bg-line"
      >
        <div className="h-full rounded-full bg-rose transition-[width] duration-300" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
