import { z } from 'zod'

export const bookingInput = z
  .strictObject({
    campsiteId: z.int().positive(),
    name: z.string().trim().min(1).max(60),
    guests: z.int().min(1),
    from: z.iso.date(),
    to: z.iso.date(),
  })
  .refine((booking) => booking.from < booking.to, {
    path: ['to'],
    error: 'The last day must be after the first day',
  })

export const campsiteQuery = z.object({
  type: z.string().optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  sort: z.enum(['price', '-price']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
})

export const loginInput = z.strictObject({
  email: z.email().toLowerCase(),
  password: z.string().min(1).max(200),
})

export const priceInput = z.strictObject({ price: z.int().min(1).max(1000) })
