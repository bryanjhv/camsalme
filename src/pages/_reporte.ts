import type { ActionError } from 'astro:actions'
import { actions, isInputError } from 'astro:actions'
import { $onSubmit, $qs } from '../lib/dom'
import { getReportData } from '../lib/report'

const $getForm = $qs('form')!
const $dateInput = $qs('input', $getForm)!
const $reportDiv = $qs('div')!
const $getLink = $qs('a', $reportDiv)!
const $tableHead = $qs('thead', $reportDiv)!
const $tableBody = $qs('tbody', $reportDiv)!

function showError(error: ActionError, message: string) {
	message = isInputError(error) ? message : `Desconocido (${error.message})`
	// eslint-disable-next-line no-alert
	alert(`ERROR: ${message}.`)
}

function setDate() {
	if ($dateInput.value)
		return
	const d = new Date()
	$dateInput.value = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => `${n}`.padStart(2, '0')).join('-')
}
setDate()

$onSubmit($getForm, async (e) => {
	e.preventDefault()
	$reportDiv.hidden = true
	$getLink.href = '#'
	$tableHead.innerHTML = ''
	$tableBody.innerHTML = ''
	const { data, error } = await actions.list(new FormData($getForm))
	if (error)
		return showError(error, 'Falló el listado de registros')
	$getLink.href = `/reporte.xlsx?date=${$dateInput.value}`
	const [cols, ...rows] = getReportData(data)
	$tableHead.innerHTML = `<tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr>`
	if (rows.length) {
		for (const row of rows)
			$tableBody.innerHTML += `<tr>${row.map(r => `<td>${r}</td>`).join('')}</tr>`
	}
	else {
		$tableBody.innerHTML = `<tr><td colspan="${cols.length}">No hay datos para la fecha seleccionada.</td></tr>`
	}
	$reportDiv.hidden = false
})
