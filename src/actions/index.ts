import type { ActionAPIContext } from 'astro:actions'
import type { Vital } from './schema'
import { ActionError, defineAction } from 'astro:actions'
import { bmi, bmiCategory, waistRisk } from '../lib/calc'
import { dayRange, msToUnix } from '../lib/date'
import { VitalGetSchema, VitalReportSchema, VitalSaveSchema } from './schema'

type OptionalToNullable<T> = {
	[K in keyof T]-?: T[K] extends undefined | infer U ? U | null : T[K]
}

function db(context: ActionAPIContext) {
	return context.locals.runtime.env.DB
}

function user(context: ActionAPIContext) {
	return context.locals.username
}

function raise(error: unknown): never {
	const { message } = error as Error
	if (message.startsWith('D1_ERROR: ')) {
		throw new ActionError({
			code: 'BAD_GATEWAY',
			message: `Database Error: ${message}`,
		})
	}
	throw new ActionError({
		code: 'INTERNAL_SERVER_ERROR',
		message: `Internal Error: ${message}`,
	})
}

const server = {
	get: defineAction({
		accept: 'form',
		input: VitalGetSchema,
		async handler(input, context) {
			const query = 'SELECT * FROM vitals WHERE code = ? AND user = ? AND created_at BETWEEN ? AND ?'
			const values: unknown[] = [input.code, user(context), ...dayRange(input.date)]
			try {
				const vital = await db(context).prepare(query).bind(...values).first<Vital>()
				return {
					code: input.code,
					date: input.date,
					vital: vital ?? undefined,
				}
			}
			catch (error) {
				raise(error)
			}
		},
	}),
	save: defineAction({
		accept: 'form',
		input: VitalSaveSchema,
		async handler(input, context) {
			const data = Object.fromEntries(
				Object.entries(input).map(([k, v]) => [k, v === undefined ? null : v]),
			) as OptionalToNullable<typeof input>
			const { id, code, weight, height, gender, waist, pressure } = data
			let query: string
			let values: unknown[]
			if (id) {
				query = 'UPDATE vitals SET weight = ?, height = ?, gender = ?, waist = ?, pressure = ?, updated_at = ? WHERE id = ?'
				values = [weight, height, gender, waist, pressure, msToUnix(Date.now()), id]
			}
			else {
				query = 'INSERT INTO vitals (code, weight, height, gender, waist, pressure, user) VALUES (?, ?, ?, ?, ?, ?, ?)'
				values = [code, weight, height, gender, waist, pressure, user(context)]
			}
			try {
				const row = await db(context).prepare(`${query} RETURNING id`).bind(...values).first<{ id: number }>()
				return {
					id: row!.id,
				}
			}
			catch (error) {
				raise(error)
			}
		},
	}),
	report: defineAction({
		accept: 'form',
		input: VitalReportSchema,
		async handler(input, context) {
			const query = 'SELECT * FROM vitals WHERE user = ? AND created_at BETWEEN ? AND ?'
			const values: unknown[] = [user(context), ...dayRange(input.date)]
			try {
				const result = await db(context).prepare(query).bind(...values).all<Vital>()
				const cols = [
					'ID',
					'Código',
					'Peso',
					'Talla',
					'IMC',
					'Categoría',
					'Género',
					'Cintura',
					'Riesgo',
					'Presión',
				]
				const rows = result.results.map((row) => {
					const { weight, height, gender, waist } = row
					const index = weight && height ? bmi(weight, height) : null
					const category = index === null ? null : bmiCategory(index)
					const risk = waist === null ? null : waistRisk(waist, gender === 1)
					return [
						`${row.id}`,
						`${row.code}`,
						`${weight ?? '-'}`,
						`${height ?? '-'}`,
						`${index ?? '-'}`,
						`${category ?? '-'}`,
						`${gender ? (gender === 1 ? 'Masculino' : 'Femenino') : '-'}`,
						`${waist ?? '-'}`,
						`${risk ?? '-'}`,
						`${row.pressure ?? '-'}`,
					]
				})
				return {
					date: input.date,
					cols,
					rows,
				}
			}
			catch (error) {
				raise(error)
			}
		},
	}),
}

export { server }
