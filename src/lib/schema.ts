import * as z from 'astro/zod'

export const Gender = {
	MALE: 1,
	FEMALE: 2,
} as const

export const GenderEnumSchema = z.nativeEnum(Gender)
export type GenderEnum = z.infer<typeof GenderEnumSchema>

export const VitalCodeSchema = z.string().regex(/^\d{1,20}$/)
export type VitalCode = z.infer<typeof VitalCodeSchema>

const DateInputSchema = z.object({
	date: z.string().date(),
})

export const GetVitalInputSchema = z.object({
	...DateInputSchema.shape,
	code: VitalCodeSchema,
})
export type GetVitalInput = z.infer<typeof GetVitalInputSchema>

export const SaveVitalInputSchema = z.object({
	...DateInputSchema.shape,
	id: z.number().int().positive().nullable(),
	code: VitalCodeSchema,
	gender: z.coerce.number().pipe(GenderEnumSchema),
	weight: z.number().positive().nullable(),
	height: z.number().positive().nullable(),
	waist: z.number().positive().nullable(),
	systolic: z.number().int().positive().nullable(),
	diastolic: z.number().int().positive().nullable(),
})
export type SaveVitalInput = z.infer<typeof SaveVitalInputSchema>

export const ListVitalInputSchema = z.object({
	...DateInputSchema.shape,
})
export type ListVitalInput = z.infer<typeof ListVitalInputSchema>

export interface VitalRow {
	id: number
	code: string
	date: string
	gender: GenderEnum
	weight: number | null
	height: number | null
	waist: number | null
	systolic: number | null
	diastolic: number | null
	username: string
}
