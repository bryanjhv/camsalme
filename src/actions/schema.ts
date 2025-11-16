import { z } from 'astro:schema'

const Gender = {
	MALE: 1,
	FEMALE: 2,
} as const

const VitalGetSchema = z.object({
	code: z.string(),
	date: z.string().date().optional(),
})

const VitalSaveSchema = z.object({
	id: z.coerce.number().int().positive().optional(),
	code: z.string(),
	weight: z.coerce.number().positive().optional(),
	height: z.coerce.number().positive().optional(),
	gender: z.coerce.number().pipe(z.nativeEnum(Gender)).optional(),
	waist: z.coerce.number().positive().optional(),
	pressure: z.string().regex(/^\d{2,3}\/\d{2,3}$/).optional(),
})

const VitalReportSchema = z.object({
	date: z.string().date(),
})

interface Vital {
	id: number
	code: string
	weight: number | null
	height: number | null
	gender: typeof Gender[keyof typeof Gender] | null
	waist: number | null
	pressure: string | null
	user: string | null
	created_at: number
	updated_at: number
}

export type { Vital }
export { VitalGetSchema, VitalReportSchema, VitalSaveSchema }
