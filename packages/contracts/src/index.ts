import { z } from "zod"

export const createBookSchema = z
    .object({
        title: z.string().trim().min(1),
        author: z.string().trim().min(1),
        totalCopies: z.number().int().positive(),
    })
    .strict()

export type CreateBookInput = z.infer<typeof createBookSchema>