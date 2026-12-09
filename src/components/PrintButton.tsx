'use client'

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-full bg-rose px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-rose-dark"
    >
      Yazdır
    </button>
  )
}
