import type { Field } from 'payload'

/**
 * Liste tablosuna "İşlemler" kolonu (Düzenle / Sil) ekler. Veritabanında saklanmaz (virtual),
 * düzenleme formunda görünmez. Koleksiyonun `defaultColumns` listesinin sonuna 'rowActions' ekle.
 */
export function rowActionsField(options: { deleteHint?: string } = {}): Field {
  return {
    name: 'rowActions',
    label: 'İşlemler',
    type: 'text',
    virtual: true,
    admin: {
      readOnly: true,
      disableListFilter: true,
      disableBulkEdit: true,
      condition: () => false,
      components: {
        Cell: {
          path: '/components/admin/RowActions#RowActions',
          clientProps: options,
        },
      },
    },
  }
}
