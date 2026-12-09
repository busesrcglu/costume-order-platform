'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'

import { createOrder } from '@/app/(frontend)/siparis/actions'
import { MinimumProgress } from '@/components/MinimumProgress'
import { useCart, useCartReady } from '@/lib/cart'
import { cartTotals, groupCartItems, minimumProgress } from '@/lib/cartItems'
import { cities } from '@/lib/cities'
import { formatPrice } from '@/lib/format'
import { formatTrPhone } from '@/lib/phone'
import { legalLinks } from '@/lib/site'

type Errors = Record<string, string>

// Sipariş formu. Doğrulamanın tek kaynağı sunucudaki şema (src/lib/order.ts); hatalar Türkçe olarak
// alanların altında gösterilir. Tarayıcının kendi uyarı balonları kapalı (noValidate), çünkü
// dili tarayıcıya göre değişiyor.
export function CheckoutForm({ minOrderTotal }: { minOrderTotal: number }) {
  return (
    // Sepet tarayıcıda yüklenene kadar içerik boyu bilinmiyor; sabit bir taban yükseklik
    // footer'ın zıplamasını (düzen kayması) önler
    <div className="min-h-[70vh]">
      <CheckoutContent minOrderTotal={minOrderTotal} />
    </div>
  )
}

function CheckoutContent({ minOrderTotal }: { minOrderTotal: number }) {
  const router = useRouter()
  const ready = useCartReady()
  const items = useCart((s) => s.items)
  const clear = useCart((s) => s.clear)
  const updatePrices = useCart((s) => s.updatePrices)

  const [errors, setErrors] = useState<Errors>({})
  const [message, setMessage] = useState<{ text: string; tone: 'error' | 'info'; cartLink?: boolean } | null>(null)
  const [pending, startTransition] = useTransition()
  const [done, setDone] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const messageRef = useRef<HTMLDivElement>(null)
  // Spam koruması: formun açıldığı an. Sunucu 3 saniyeden kısa sürede gönderilen formu reddeder.
  const startedAt = useRef(0)
  useEffect(() => {
    startedAt.current = Date.now()
  }, [])

  // Hata gelince ilk hatalı alana ya da mesaja odaklan (mobilde kullanıcı nerede hata olduğunu görsün)
  useEffect(() => {
    const first = Object.keys(errors)[0]
    if (first) {
      const el = formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)
      if (el) {
        el.focus()
        return
      }
    }
    if (message) messageRef.current?.focus()
  }, [errors, message])

  if (done) {
    return <p className="mt-10 text-center text-muted">Siparişiniz gönderildi, yönlendiriliyorsunuz…</p>
  }

  if (!ready) {
    return <div className="mt-10 h-96 animate-pulse rounded-lg bg-pearl" aria-label="Yükleniyor" />
  }

  const { count, total } = cartTotals(items)
  const { reached } = minimumProgress(total, minOrderTotal)

  if (items.length === 0 || !reached) {
    return (
      <div className="mx-auto mt-10 max-w-md text-center">
        <p className="text-muted">
          {items.length === 0
            ? 'Sepetiniz boş. Sipariş vermek için önce sepete ürün ekleyin.'
            : 'Sepet tutarı minimum sipariş tutarının altında.'}
        </p>
        {items.length > 0 && (
          <div className="mt-6 text-left">
            <MinimumProgress total={total} minOrderTotal={minOrderTotal} />
          </div>
        )}
        <Link
          href={items.length === 0 ? '/' : '/sepet'}
          className="mt-6 inline-block rounded-full bg-rose px-6 py-3 text-[15px] text-white hover:bg-rose-dark"
        >
          {items.length === 0 ? 'Kostümlere göz atın' : 'Sepete dön'}
        </Link>
      </div>
    )
  }

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (pending) return
    const fd = new FormData(e.currentTarget)
    const text = (name: string) => String(fd.get(name) ?? '')
    const input = {
      customer: {
        name: text('name'),
        phone: text('phone'),
        email: text('email'),
        institution: text('institution'),
        city: text('city'),
        district: text('district'),
        address: text('address'),
        note: text('note'),
      },
      items: items.map((i) => ({
        productId: i.productId,
        ageGroupId: i.ageGroupId,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
      consents: {
        preInfo: fd.get('preInfo') === 'on',
        contract: fd.get('contract') === 'on',
        kvkk: fd.get('kvkk') === 'on',
      },
      website: text('website'),
      startedAt: startedAt.current,
    }

    startTransition(async () => {
      setErrors({})
      setMessage(null)
      let result: Awaited<ReturnType<typeof createOrder>>
      try {
        result = await createOrder(input)
      } catch {
        setMessage({ text: 'Bağlantı kurulamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.', tone: 'error' })
        return
      }

      if (result.ok) {
        setDone(true)
        router.replace(`/siparis/tesekkurler?no=${encodeURIComponent(result.orderNo)}`)
        clear()
        return
      }

      switch (result.code) {
        case 'VALIDATION':
          setErrors(result.fieldErrors)
          setMessage({ text: result.message, tone: 'error' })
          break
        case 'PRICE_CHANGED':
          updatePrices(result.cart)
          setMessage({ text: result.message, tone: 'info' })
          break
        case 'INVALID_ITEM':
        case 'BELOW_MINIMUM':
          // Sepette düzeltilmesi gereken bir şey var
          setMessage({ text: result.message, tone: 'error', cartLink: true })
          break
        default:
          setMessage({ text: result.message, tone: 'error' })
      }
    })
  }

  const err = (key: string) => errors[key]

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14">
      <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-8">
        <div ref={messageRef} tabIndex={-1} aria-live="assertive" className="focus:outline-none">
          {message && (
            <p
              className={`rounded-lg px-4 py-3 text-[14px] ${
                message.tone === 'error' ? 'border border-rose bg-white text-rose-dark' : 'bg-blush text-ink'
              }`}
            >
              {message.text}
              {(message.cartLink || errors.items) && (
                <>
                  {' '}
                  <Link href="/sepet" className="font-semibold underline underline-offset-2">
                    Sepete git
                  </Link>
                </>
              )}
            </p>
          )}
        </div>

        <fieldset className="space-y-4">
          <legend className="text-[13px] font-semibold uppercase tracking-[0.04em]">İletişim bilgileri</legend>
          <Field name="name" label="Ad soyad" error={err('customer.name')} required autoComplete="name" />
          <Field
            name="phone"
            label="Cep telefonu"
            error={err('customer.phone')}
            required
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="0532 123 45 67"
            hint="Siparişinizi teyit etmek için bu numarayı arayacağız."
            format={formatTrPhone}
          />
          <Field
            name="email"
            label="E-posta"
            error={err('customer.email')}
            type="email"
            inputMode="email"
            autoComplete="email"
          />
          <Field
            name="institution"
            label="Kurum / okul adı"
            error={err('customer.institution')}
            autoComplete="organization"
          />
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="text-[13px] font-semibold uppercase tracking-[0.04em]">Teslimat adresi</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="city" required>
                İl
              </Label>
              <select
                id="city"
                name="city"
                data-field="customer.city"
                defaultValue=""
                aria-invalid={Boolean(err('customer.city'))}
                aria-describedby={err('customer.city') ? 'city-error' : undefined}
                className={inputClass(Boolean(err('customer.city')))}
              >
                <option value="" disabled>
                  Seçin
                </option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <FieldError id="city-error" message={err('customer.city')} />
            </div>
            <Field name="district" label="İlçe" error={err('customer.district')} required autoComplete="address-level2" />
          </div>
          <Field
            name="address"
            label="Adres"
            error={err('customer.address')}
            required
            multiline
            autoComplete="street-address"
            placeholder="Mahalle, sokak, bina ve daire no"
          />
          <Field
            name="note"
            label="Sipariş notu"
            error={err('customer.note')}
            multiline
            placeholder="Örn. gösteri tarihi, beden notları, teslimat saatleri"
          />
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="sr-only">Onaylar</legend>
          <Consent name="preInfo" error={err('consents.preInfo')}>
            <LegalLink {...legalLinks.preInfo} />&apos;nu okudum ve onaylıyorum.
          </Consent>
          <Consent name="contract" error={err('consents.contract')}>
            <LegalLink {...legalLinks.contract} />&apos;ni okudum ve onaylıyorum.
          </Consent>
          <Consent name="kvkk" error={err('consents.kvkk')}>
            <LegalLink {...legalLinks.kvkk} />&apos;ni okudum.
          </Consent>
        </fieldset>

        {/* Honeypot: insanlar görmez ve boş bırakır; botlar doldurur */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="website">Web siteniz</label>
          <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="h-12 w-full rounded-full bg-rose text-[15px] font-semibold text-white transition-colors hover:bg-rose-dark disabled:cursor-wait disabled:opacity-70"
        >
          {pending ? 'Gönderiliyor…' : 'Sipariş talebini gönder'}
        </button>
        <p className="text-center text-[13px] leading-relaxed text-muted">
          Sitede ödeme alınmaz. Siparişinizi aldıktan sonra sizi arayıp teyit ederiz; ödemeyi o görüşmede
          planlarız.
        </p>
      </form>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-lg border border-line p-5">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.04em]">Siparişiniz</h2>
          <ul className="mt-4 space-y-3 text-[14px]">
            {groupCartItems(items).map((g) => (
              <li key={g.productId}>
                <p className="leading-snug">{g.title}</p>
                <p className="mt-0.5 text-[13px] text-muted">
                  {g.lines.map((l) => `${l.ageLabel}: ${l.quantity}`).join(' · ')}
                </p>
                <p className="mt-0.5 text-right tabular-nums">{formatPrice(g.total)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-line pt-4 text-[15px]">
            <div className="flex justify-between">
              <dt className="text-muted">Toplam adet</dt>
              <dd className="tabular-nums">{count}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Kargo</dt>
              <dd>Ücretsiz</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Toplam</dt>
              <dd className="text-[18px] font-bold tabular-nums">{formatPrice(total)}</dd>
            </div>
          </dl>
          <Link href="/sepet" className="mt-4 block text-center text-[14px] text-rose underline underline-offset-2">
            Sepeti düzenle
          </Link>
        </div>
      </aside>
    </div>
  )
}

const inputClass = (invalid: boolean) =>
  `mt-1.5 block w-full rounded-lg border bg-white px-4 py-3 text-[16px] placeholder:text-muted focus:border-ink focus:outline-none ${
    invalid ? 'border-rose' : 'border-line'
  }`

function Label({ htmlFor, required, children }: { htmlFor: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="text-[14px] font-semibold">
      {children}
      {required ? (
        <span className="text-rose" aria-hidden="true">
          {' '}
          *
        </span>
      ) : (
        <span className="font-normal text-muted"> (isteğe bağlı)</span>
      )}
    </label>
  )
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="mt-1.5 text-[13px] text-rose-dark">
      {message}
    </p>
  )
}

type FieldProps = {
  name: string
  label: string
  error?: string
  required?: boolean
  multiline?: boolean
  hint?: string
  /** Yazarken değeri biçimler (örn. telefon: "0532 123 45 67") */
  format?: (value: string) => string
} & Pick<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'inputMode' | 'autoComplete' | 'placeholder'>

function Field({ name, label, error, required, multiline, hint, format, ...rest }: FieldProps) {
  const describedBy = [error ? `${name}-error` : null, hint ? `${name}-hint` : null].filter(Boolean).join(' ')
  const common = {
    id: name,
    name,
    'data-field': `customer.${name}`,
    'aria-invalid': Boolean(error),
    'aria-required': required,
    'aria-describedby': describedBy || undefined,
    className: inputClass(Boolean(error)),
    autoComplete: rest.autoComplete,
    placeholder: rest.placeholder,
  }
  return (
    <div>
      <Label htmlFor={name} required={required}>
        {label}
      </Label>
      {multiline ? <textarea rows={3} {...common} /> : <input
          type={rest.type ?? 'text'}
          inputMode={rest.inputMode}
          onChange={
            format
              ? (e) => {
                  // Alan kontrolsüz (FormData ile okunuyor); biçimli değeri doğrudan yaz
                  e.currentTarget.value = format(e.currentTarget.value)
                }
              : undefined
          }
          {...common}
        />}
      {hint && !error && (
        <p id={`${name}-hint`} className="mt-1.5 text-[13px] text-muted">
          {hint}
        </p>
      )}
      <FieldError id={`${name}-error`} message={error} />
    </div>
  )
}

function Consent({ name, error, children }: { name: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3 text-[14px] leading-relaxed">
        <input
          type="checkbox"
          name={name}
          data-field={`consents.${name}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          className="mt-1 size-[18px] shrink-0 accent-rose"
        />
        <span>{children}</span>
      </label>
      <FieldError id={`${name}-error`} message={error} />
    </div>
  )
}

function LegalLink({ label, href }: { label: string; href: string }) {
  return (
    <Link href={href} target="_blank" className="font-semibold text-rose underline underline-offset-2">
      {label}
    </Link>
  )
}
