import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { revalidateHooks } from '@/hooks/revalidateSite'

// Yaş grupları ayrı bir liste olarak tutuluyor; böylece her üründe aynı yazımla
// seçilir ("3-4 Yaş" / "3-4 yaş" / "3 - 4" karmaşası olmaz) ve sitede yaşa göre
// filtreleme yapılabilir. Fiyat yaşa göre değişmiyor (referans sitedeki gibi).
export const AgeGroups: CollectionConfig = {
  slug: 'age-groups',
  labels: {
    singular: 'Yaş Grubu',
    plural: 'Yaş Grupları',
  },
  admin: {
    group: 'Ürünler',
    useAsTitle: 'label',
    defaultColumns: ['label', 'order'],
    description: 'Ürünlerde seçilebilen yaş aralıkları. Sırayı "Sıra" alanı belirler.',
  },
  defaultSort: 'order',
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: revalidateHooks,
  fields: [
    {
      name: 'label',
      label: 'Yaş aralığı',
      type: 'text',
      required: true,
      unique: true,
      admin: { description: 'Örn: "3-4 Yaş"' },
    },
    {
      name: 'order',
      label: 'Sıra',
      type: 'number',
      required: true,
      defaultValue: 10,
      admin: { description: 'Küçükten büyüğe sıralanır.' },
    },
  ],
}
