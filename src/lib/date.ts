import { TIME_ZONE } from '../consts'

function todayDate() {
	return new Date()
		.toLocaleDateString('en-CA', { timeZone: TIME_ZONE })
}

function todayFull() {
	return new Date()
		.toLocaleString('sv-SE', { timeZone: TIME_ZONE })
		.replaceAll('-', '')
		.replaceAll(':', '')
		.replace(' ', '-')
}

function msToUnix(ms: number) {
	return Math.floor(ms / 1000)
}

function unixToMs(unix: number) {
	return unix * 1000
}

function msOffsetAt(date: Date): number {
	const parts = new Intl
		.DateTimeFormat('en-CA', {
			timeZone: TIME_ZONE,
			dateStyle: 'short',
			timeStyle: 'medium',
			hourCycle: 'h23',
		})
		.formatToParts(date)
		.filter(p => p.type !== 'literal')
		.map(p => Number.parseInt(p.value, 10))
	const utcDateTimestamp = Date.UTC(parts[0]!, parts[1]! - 1, parts[2], parts[3], parts[4], parts[5])
	return utcDateTimestamp - date.getTime()
}

function dayRange(dateStr?: string): [number, number] {
	const date = dateStr || (new Date()).toLocaleDateString('en-CA', { timeZone: TIME_ZONE })
	const startOfDayUTC = new Date(`${date}T00:00:00Z`)
	const nextDayStartUTC = new Date(`${date}T24:00:00Z`)
	return [
		msToUnix(startOfDayUTC.getTime() - msOffsetAt(startOfDayUTC)),
		msToUnix((nextDayStartUTC.getTime() - msOffsetAt(nextDayStartUTC))) - 1,
	]
}

export { dayRange, msToUnix, todayDate, todayFull, unixToMs }
