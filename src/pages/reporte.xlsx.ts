import type { APIRoute } from 'astro'
import { actions } from 'astro:actions'
import ExcelJS from 'exceljs'
import { VitalReportSchema } from '../actions/schema'
import { todayFull } from '../lib/date'

const GET: APIRoute = async ({ request, callAction }) => {
	const query = Object.fromEntries(new URL(request.url).searchParams.entries())
	const input = VitalReportSchema.safeParse(query)
	if (!input.success) {
		return Response.json(
			{ error: 'Invalid query parameters' },
			{ status: 400 },
		)
	}
	const form = new FormData()
	for (const [key, value] of Object.entries(input.data))
		form.append(key, value)

	const result = await callAction(actions.report, form)
	if (result.error) {
		return Response.json(
			{ error: 'Failed to generate report' },
			{ status: 500 },
		)
	}

	const book = new ExcelJS.Workbook()
	const sheet = book.addWorksheet(input.data.date)

	sheet.addTable({
		name: 'ReporteTable',
		ref: 'A1',
		headerRow: true,
		columns: result.data.cols.map(col => ({
			name: col,
			filterButton: ['Categoría', 'Género', 'Riesgo'].includes(col),
		})),
		rows: result.data.rows,
	})

	const buffer = await book.xlsx.writeBuffer()
	return new Response(buffer, {
		headers: {
			'Content-Disposition': `attachment; filename="reporte-${todayFull()}.xlsx"`,
			'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
		},
	})
}

export { GET }
