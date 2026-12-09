'use client'

import { TextInput, useField } from '@payloadcms/ui'
import type { TextFieldClientComponent, Validate } from 'payload'
import { useCallback } from 'react'

import { formatTrPhone } from '@/lib/phone'

// Admin'de telefon alanı: yazarken "0532 123 45 67" biçiminde gösterir.
// Veritabanına alanın beforeValidate hook'u sadece rakamları yazar (bkz. src/fields/phone.ts).
export const PhoneField: TextFieldClientComponent = (props) => {
  const { field, path: pathFromProps, readOnly, validate } = props
  const { label, required, admin } = field

  // Payload'ın TextField'ındaki gibi: alanın validate fonksiyonunu formda da çalıştır
  const memoizedValidate = useCallback<Validate>(
    (value, options) =>
      typeof validate === 'function' ? validate(value, { ...options, required } as never) : true,
    [validate, required],
  )

  const {
    customComponents: { AfterInput, BeforeInput, Description, Error, Label } = {},
    disabled,
    path,
    setValue,
    showError,
    value,
  } = useField<string>({ potentiallyStalePath: pathFromProps, validate: memoizedValidate })

  return (
    <TextInput
      path={path}
      value={formatTrPhone(value ?? '')}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setValue(formatTrPhone(e.target.value))}
      label={label}
      Label={Label}
      required={required}
      readOnly={readOnly || disabled}
      showError={showError}
      Error={Error}
      description={admin?.description}
      Description={Description}
      AfterInput={AfterInput}
      BeforeInput={BeforeInput}
      placeholder={typeof admin?.placeholder === 'string' ? admin.placeholder : '0532 123 45 67'}
      htmlAttributes={{ autoComplete: 'off' }}
      style={admin?.width ? ({ '--field-width': admin.width } as React.CSSProperties) : { flex: '1 1 auto' }}
    />
  )
}
