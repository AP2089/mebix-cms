import { z } from 'zod'

function optionalNum(message = 'Должно быть числом') {
  return z
    .string()
    .refine((v) => v.trim() === '' || Number.isFinite(Number(v)), { message })
}

export const productFormSchema = z.object({
  title: z.string().trim().min(1, 'Укажите название'),
  slug: z.string().trim().min(1, 'Укажите slug'),
  sku: z.string().trim().min(1, 'Укажите SKU'),
  categoryId: z.string().min(1, 'Выберите категорию'),
  price: z
    .string()
    .trim()
    .min(1, 'Укажите цену')
    .refine((v) => Number.isFinite(Number(v)) && Number(v) > 0, {
      message: 'Цена должна быть больше 0',
    }),
  salePrice: optionalNum('Цена со скидкой должна быть числом'),
  stock: optionalNum('Остаток должен быть числом'),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']),
  description: z.string().trim().min(1, 'Укажите описание'),
  widthMm: optionalNum(),
  heightMm: optionalNum(),
  depthMm: optionalNum(),
  brand: z.string(),
  material: z.string(),
  color: z.string(),
  style: z.string(),
  room: z.string(),
  furnitureType: z.string(),
  collection: z.string(),
  leadTimeDays: optionalNum('Срок должен быть числом'),
  imageUrl: z.string(),
  isNew: z.boolean(),
  isSale: z.boolean(),
})

export type ProductFormValues = z.infer<typeof productFormSchema>

export function emptyProductFormValues(): ProductFormValues {
  return {
    title: '',
    slug: '',
    sku: '',
    categoryId: '',
    price: '',
    salePrice: '',
    stock: '',
    status: 'DRAFT',
    description: '',
    widthMm: '',
    heightMm: '',
    depthMm: '',
    brand: '',
    material: '',
    color: '',
    style: '',
    room: '',
    furnitureType: '',
    collection: '',
    leadTimeDays: '',
    imageUrl: '',
    isNew: false,
    isSale: false,
  }
}
