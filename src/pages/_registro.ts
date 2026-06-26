/* eslint-disable no-alert */

import type { ActionError } from 'astro:actions'
import { actions, isInputError } from 'astro:actions'
import { bmi, bmiCategory, cvdRisk } from '../lib/calc'
import { $onInput, $onSubmit, $qsa } from '../lib/dom'
import { Gender } from '../lib/schema'

const [$getForm, $saveForm] = $qsa('form')
const [$codeInput, $dateInput] = $qsa('input', $getForm!)
const [
	$idHidden,
	$codeHidden,
	$dateHidden,
	$maleRadio,
	$femaleRadio,
	$weightInput,
	$heightInput,
	$bmiOutput,
	$waistInput,
	$cvdOutput,
	$systolicInput,
	$diastolicInput,
] = $qsa('input', $saveForm!)

function showError(error: ActionError, message: string) {
	message = isInputError(error) ? message : `Desconocido (${error.message})`
	alert(`ERROR: ${message}.`)
}

function setDate() {
	if ($dateInput!.value)
		return
	const d = new Date()
	$dateInput!.value = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => `${n}`.padStart(2, '0')).join('-')
}
setDate()

function updateBMI() {
	$bmiOutput!.value = ''
	const weight = $weightInput!.valueAsNumber
	const height = $heightInput!.valueAsNumber
	if (!(weight > 0 && height > 0))
		return
	const index = bmi(weight, height)
	$bmiOutput!.value = `${index.toFixed(2)} - ${bmiCategory(index)}`
}
$onInput($weightInput!, updateBMI)
$onInput($heightInput!, updateBMI)

function updateCVD() {
	$cvdOutput!.value = ''
	const waist = $waistInput!.valueAsNumber
	const male = $maleRadio!.checked
	const female = $femaleRadio!.checked
	if (!(waist > 0 && (male || female)))
		return
	const risk = cvdRisk(waist, male)
	$cvdOutput!.value = `Riesgo ${risk}`
}
$onInput($waistInput!, updateCVD)
$onInput($maleRadio!, updateCVD)
$onInput($femaleRadio!, updateCVD)

$onSubmit($getForm!, async (e) => {
	e.preventDefault()
	$saveForm!.hidden = true
	$saveForm!.reset()
	const { data, error } = await actions.get(new FormData($getForm))
	if (error)
		return showError(error, 'Falló la búsqueda del registro')
	$saveForm!.hidden = false
	if (!data) {
		$codeHidden!.value = $codeInput!.value
		$dateHidden!.value = $dateInput!.value
		return
	}
	$idHidden!.value = `${data.id}`
	$codeHidden!.value = data.code
	$dateHidden!.value = data.date
	$maleRadio!.checked = data.gender === Gender.MALE
	$femaleRadio!.checked = data.gender === Gender.FEMALE
	$weightInput!.value = data.weight ? `${data.weight}` : ''
	$heightInput!.value = data.height ? `${data.height}` : ''
	$waistInput!.value = data.waist ? `${data.waist}` : ''
	$systolicInput!.value = data.systolic ? `${data.systolic}` : ''
	$diastolicInput!.value = data.diastolic ? `${data.diastolic}` : ''
	updateBMI()
	updateCVD()
})

$onSubmit($saveForm!, async (e) => {
	e.preventDefault()
	const { data, error } = await actions.save(new FormData($saveForm))
	if (error)
		return showError(error, 'Falló el registro de los datos')
	$saveForm!.hidden = true
	$saveForm!.reset()
	alert(`INFO: Registro #${data!.id} exitoso.`)
	$getForm!.reset()
	setDate()
})
