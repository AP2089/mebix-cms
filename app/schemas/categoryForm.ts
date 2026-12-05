import { z } from 'zod'

export const categoryFormSchema = z.object({
  title: z
    .string({ required_error: 'Укажите название' })
    .trim()
    .min(1, 'Укажите название')
    .max(200, 'Название слишком длинное'),
  slug: z
    .string({ required_error: 'Укажите slug' })
    .trim()
    .min(1, 'Укажите slug')
    .max(200, 'Slug слишком длинный'),
  description: z.string().trim().max(2000, 'Описание слишком длинное').optional().or(z.literal('')),
  imageUrl: z
    .string()
    .trim()
    .refine((v) => v === '' || /^https?:\/\//i.test(v), {
      message: 'Укажите корректный URL',
    }),
  sortOrder: z
    .string()
    .trim()
    .refine((v) => v === '' || Number.isFinite(Number(v)), {
      message: 'Порядок должен быть числом',
    }),
})

export type CategoryFormValues = z.infer<typeof categoryFormSchema>
