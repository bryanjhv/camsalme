import { bmi, bmiCategory } from '../lib/calc'

function $<T extends HTMLElement>(id: string) {
	return document.getElementById(id) as T
}

const codeInput = $<HTMLInputElement>('code')
const getButton = $<HTMLButtonElement>('get')
codeInput.addEventListener('input', enableGet)
enableGet()

function enableGet() {
	getButton.disabled = codeInput.value.trim() === ''
}

const weightInput = $<HTMLInputElement>('weight')
const heightInput = $<HTMLInputElement>('height')
const bmiOutput = $<HTMLInputElement>('bmi')
weightInput.addEventListener('change', fixDecimal)
heightInput.addEventListener('change', fixDecimal)
weightInput.addEventListener('input', refreshBMI)
heightInput.addEventListener('input', refreshBMI)
refreshBMI()

function fixDecimal(this: HTMLInputElement) {
	this.value = parseFloat(this.value).toFixed(2)
}

function refreshBMI() {
	bmiOutput.value = ''
	const weight = weightInput.valueAsNumber
	const height = heightInput.valueAsNumber
	if (!(weight > 0 && height > 0))
		return
	const index = bmi(weight, height)
	bmiOutput.value = `${index.toFixed(2)} - ${bmiCategory(index)}`
}

const waistInput = $<HTMLInputElement>('waist')
const maleInput = $<HTMLInputElement>('male')
const femaleInput = $<HTMLInputElement>('female')
const riskOutput = $<HTMLInputElement>('risk')
waistInput.addEventListener('change', fixDecimal)

function calculateRisk() {
	riskOutput.value = ''
	const waist = waistInput.valueAsNumber
	if (!(waist > 0))
		return
	const isMale = maleInput.checked
	const [low, high] = isMale ? [94, 102] : [80, 88]
	if (waist < low)
		riskOutput.value = 'Riesgo bajo'
	else if (waist < high)
		riskOutput.value = 'Riesgo moderado'
	else
		riskOutput.value = 'Riesgo alto'
}
waistInput.addEventListener('input', calculateRisk)
maleInput.addEventListener('input', calculateRisk)
femaleInput.addEventListener('input', calculateRisk)
calculateRisk()
