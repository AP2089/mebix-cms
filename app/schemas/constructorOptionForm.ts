import { z } from 'zod'

export const constructorOptionFormSchema = z.object({
  title: z.string().trim().min(1, 'Укажите название'),
  key: z.string().trim().min(1, 'Укажите ключ'),
  groupTitle: z.string().trim().min(1, 'Укажите группу'),
  groupKey: z.string().trim().min(1, 'Укажите ключ группы'),
  priceDelta: z
    .string()
    .trim()
    .refine((v) => v === '' || Number.isFinite(Number(v)), {
      message: 'Дельта цены должна быть числом',
    }),
  sortOrder: z
    .string()
    .trim()
    .refine((v) => v === '' || Number.isFinite(Number(v)), {
      message: 'Порядок должен быть числом',
    }),
  swatch: z.string().trim().max(64, 'Swatch слишком длинный').optional().or(z.literal('')),
  isDefault: z.boolean(),
})

export type ConstructorOptionFormValues = z.infer<typeof constructorOptionFormSchema>
