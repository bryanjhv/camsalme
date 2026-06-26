import type { ListVitalValues } from '../lib/report'
import type { VitalRow } from '../lib/schema'
import { defineAction } from 'astro:actions'
import { listVitalCols } from '../lib/report'
import { GetVitalInputSchema, ListVitalInputSchema, SaveVitalInputSchema } from '../lib/schema'

export const server = {
	get: defineAction({
		accept: 'form',
		input: GetVitalInputSchema,
		async handler(
			{ code, date },
			{ locals: { username, runtime: { env: { DB } } } },
		) {
			const query = 'SELECT * FROM vitals WHERE code = ? AND date = ? AND username = ?'
			const values: unknown[] = [code, date, username]
			return DB.prepare(query).bind(...values).first<VitalRow>()
		},
	}),
	save: defineAction({
		accept: 'form',
		input: SaveVitalInputSchema,
		async handler(
			{ id, code, date, gender, weight, height, waist, systolic, diastolic },
			{ locals: { username, runtime: { env: { DB } } } },
		) {
			let query: string
			let values: unknown[]
			if (id) {
				query = 'UPDATE vitals SET gender = ?, weight = ?, height = ?, waist = ?, systolic = ?, diastolic = ? WHERE id = ?'
				values = [gender, weight, height, waist, systolic, diastolic, id]
			}
			else {
				query = 'INSERT INTO vitals (code, date, gender, weight, height, waist, systolic, diastolic, username) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
				values = [code, date, gender, weight, height, waist, systolic, diastolic, username]
			}
			query += ' RETURNING id'
			return DB.prepare(query).bind(...values).first<Pick<VitalRow, 'id'>>()
		},
	}),
	list: defineAction({
		accept: 'form',
		input: ListVitalInputSchema,
		async handler(
			{ date },
			{ locals: { username, runtime: { env: { DB } } } },
		) {
			const query = `SELECT ${listVitalCols.join(', ')} FROM vitals WHERE date = ? AND username = ?`
			const values: unknown[] = [date, username]
			return DB.prepare(query).bind(...values).raw<ListVitalValues>()
		},
	}),
	dates: defineAction({
		async handler(_, { locals: { username, runtime: { env: { DB } } } }) {
			const query = `SELECT DISTINCT date FROM vitals WHERE username = ? ORDER BY date DESC`
			return DB.prepare(query).bind(username).all<Pick<VitalRow, 'date'>>().then(r => r.results.map(r => r.date))
		},
	}),
}
