import { defineMiddleware } from 'astro:middleware'
import { APP_NAME } from './consts'
import { todayDate } from './lib/date'

const cookieKey = APP_NAME.toLowerCase()
const unauthorizedResponse = new Response('Unauthorized', {
	status: 401,
	headers: { 'WWW-Authenticate': 'Basic realm="Secure Area"' },
})

const onRequest = defineMiddleware(async (context, next) => {
	if (context.url.pathname.startsWith('/favicon.ico'))
		return next()

	let username = context.cookies.get(cookieKey)?.value

	if (!username) {
		const authValue = context.request.headers.get('authorization')
		const encoded = authValue?.split('Basic ')[1]
		if (!encoded)
			return unauthorizedResponse
		const [user, pass] = atob(encoded).split(':')
		if (!user || !pass)
			return unauthorizedResponse
		if (pass !== todayDate().split('-').reverse().join(''))
			return unauthorizedResponse

		username = user.toUpperCase()
		context.cookies.set(cookieKey, username, { httpOnly: true })
	}

	context.locals.username = username
	return next()
})

export { onRequest }
