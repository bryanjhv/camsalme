const reportLink = document.querySelector('a[download]') as HTMLAnchorElement

const now = new Date()
const pad = (n: number) => n.toString().padStart(2, '0')
const time = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
reportLink.download = `reporte-${time}.csv`
