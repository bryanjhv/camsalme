import type { ActionError } from 'astro:actions'
import { actions, isInputError } from 'astro:actions'
import { bmi, bmiCategory, cvdRisk } from '../lib/calc'
import { Gender } from '../lib/schema'

const $alertDialog = document.querySelector('dialog')
const $alertBody = $alertDialog!.querySelector('p')

const [$getForm, $saveForm] = document.querySelectorAll('form')
const [$codeInput, $dateInput] = $getForm!.querySelectorAll('input')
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
] = $saveForm!.querySelectorAll('input')

function setAlert(body?: string) {
	$alertBody!.textContent = body ?? ''
	if (!body)
		$alertDialog!.close()
}

function showError(error: ActionError, message: string) {
	message = isInputError(error) ? message : `Desconocido (${error.message})`
	setAlert(`ERROR: ${message}.`)
	$alertDialog!.showModal()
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
	$bmiOutput!.value = `${index.toFixed(1)} - ${bmiCategory(index)}`
}
$weightInput!.addEventListener('input', updateBMI)
$heightInput!.addEventListener('input', updateBMI)

function updateCVD() {
	$cvdOutput!.value = ''
	const waist = $waistInput!.valueAsNumber
	if (!(waist > 0))
		return
	const risk = cvdRisk(waist, $maleRadio!.checked)
	$cvdOutput!.value = `Riesgo ${risk}`
}
$waistInput!.addEventListener('input', updateCVD)
$maleRadio!.addEventListener('input', updateCVD)
$femaleRadio!.addEventListener('input', updateCVD)

// eslint-disable-next-line ts/no-misused-promises
$getForm!.addEventListener('submit', async (e) => {
	e.preventDefault()
	setAlert()
	$saveForm!.hidden = true
	$saveForm!.reset()
	const { data, error } = await actions.get(new FormData($getForm))
	if (error)
		return showError(error, 'Falló la búsqueda del regsitro')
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

// eslint-disable-next-line ts/no-misused-promises
$saveForm!.addEventListener('submit', async (e) => {
	e.preventDefault()
	setAlert()
	const { data, error } = await actions.save(new FormData($saveForm))
	if (error)
		return showError(error, 'Falló el registro de los datos')
	$saveForm!.hidden = true
	$saveForm!.reset()
	setAlert(`INFO: Registro #${data!.id} exitoso.`)
	$alertDialog!.showModal()
	$getForm!.reset()
	setDate()
})
