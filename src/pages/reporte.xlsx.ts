import type { APIRoute } from 'astro'
import { actions, isInputError } from 'astro:actions'
import ExcelJS from 'exceljs'
import { APP_NAME } from '../consts'
import { getReportData } from '../lib/report'

export const GET: APIRoute = async ({ request, callAction }) => {
	const form = new FormData()
	const query = new URL(request.url).searchParams
	for (const [key, value] of query)
		form.append(key, value)
	const result = await callAction(actions.list, form)
	const { data, error } = result
	if (error) {
		const badReq = isInputError(error)
		return Response.json(
			{ error: badReq ? 'Invalid query parameters.' : 'Failed to generate report.' },
			{ status: badReq ? 400 : 500 },
		)
	}
	const date = query.get('date')!
	const book = new ExcelJS.Workbook()
	book.creator = APP_NAME
	book.created = new Date()
	const sheet = book.addWorksheet(date)
	const [cols, ...rows] = getReportData(data)
	sheet.addTable({
		name: 'Reporte',
		ref: 'A1',
		style: {
			theme: 'TableStyleMedium5',
			showFirstColumn: true,
			showRowStripes: true,
		},
		columns: cols.map(c => ({
			name: c,
			filterButton: (['Cat. IMC', 'Género', 'RCV'] as (typeof c)[]).includes(c),
		})),
		rows,
	})
	const buffer = await book.xlsx.writeBuffer()
	return new Response(buffer, {
		headers: {
			'Content-Disposition': `attachment; filename="reporte-${date.replaceAll('-', '')}.xlsx"`,
			'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
		},
	})
}
