import type { VitalRow } from './schema'
import { bmi, bmiCategory, cvdRisk } from './calc'
import { Gender } from './schema'

export type ListVitalRow = Omit<VitalRow, 'date' | 'username'>
export const listVitalCols = [
	'id',
	'code',
	'gender',
	'weight',
	'height',
	'waist',
	'systolic',
	'diastolic',
] as const satisfies readonly (keyof ListVitalRow)[]
type GetRowValues<T, K extends readonly (keyof T)[]> = {
	[I in keyof K]: K[I] extends keyof T ? T[K[I]] : never;
}
export type ListVitalValues = GetRowValues<ListVitalRow, typeof listVitalCols>

export const reportColNames = [
	'ID',
	'Código',
	'Peso',
	'Talla',
	'IMC',
	'Cat. IMC',
	'Género',
	'Perímetro',
	'RCV',
	'Presión',
] as const

function reportColValue(v: Partial<ListVitalRow>) {
	const bmiVal = v.weight && v.height ? bmi(v.weight, v.height) : undefined
	const isMale = v.gender === Gender.MALE
	return [
		`${v.id!}`,
		v.code!,
		v.weight?.toFixed(1) ?? '',
		v.height?.toFixed(1) ?? '',
		`${bmiVal?.toFixed(2) ?? ''}`,
		bmiVal ? bmiCategory(bmiVal) : '',
		isMale ? 'Masculino' : 'Femenino',
		`${v.waist ?? ''}`,
		v.waist ? cvdRisk(v.waist, isMale) : '',
		v.systolic && v.diastolic ? `${v.systolic}/${v.diastolic}` : '',
	] satisfies string[]
}

export function getReportData(rows: ListVitalValues[]) {
	return [
		reportColNames,
		...rows.map((row) => {
			const vital = row.reduce<Partial<ListVitalRow>>(
				(obj, val, i) => ({
					...obj,
					[listVitalCols[i] as keyof ListVitalRow]: val,
				}),
				{},
			)
			return reportColValue(vital)
		}),
	] as const
}
