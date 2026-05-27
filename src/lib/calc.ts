function bmi(weight: number, height: number) {
	return +(weight / (height ** 2)).toFixed(2)
}

function bmiCategory(bmi: number) {
	if (bmi < 18.5)
		return 'Bajo peso'
	else if (bmi < 25)
		return 'Saludable'
	else if (bmi < 30)
		return 'Sobrepeso'
	else if (bmi < 35)
		return 'Obesidad 1'
	else if (bmi < 40)
		return 'Obesidad 2'
	else
		return 'Obesidad 3 Mórbida'
}

function waistRisk(waist: number, male: boolean) {
	const [low, high] = male ? [94, 102] : [80, 88]
	if (waist < low)
		return 'Bajo'
	else if (waist < high)
		return 'Moderado'
	else
		return 'Alto'
}

export { bmi, bmiCategory, waistRisk }
