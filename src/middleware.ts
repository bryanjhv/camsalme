import { defineMiddleware } from 'astro:middleware'
import { APP_NAME } from './consts'

const onRequest = defineMiddleware(async (context, next) => {
	if (context.url.pathname.startsWith('/favicon.ico'))
		return next()

	const { env } = context.locals.runtime
	const auth = context.request.headers.get('authorization')
	const users = JSON.parse(env.AUTH_USERS || '{}') as Record<string, string>

	if (auth?.startsWith('Basic ')) {
		try {
			const decoded = atob(auth.slice(6))
			const colon = decoded.indexOf(':')
			if (colon > 0) {
				const username = decoded.slice(0, colon)
				const password = decoded.slice(colon + 1)
				if (users[username] === password) {
					context.locals.username = username
					return await next()
				}
			}
		}
		catch {}
	}

	return new Response('Unauthorized', {
		status: 401,
		headers: { 'WWW-Authenticate': `Basic realm="${APP_NAME}"` },
	})
})

export { onRequest }
