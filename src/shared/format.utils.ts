export default function formatUtils() {
  const formatNumber = (number: any) => {
    if (!number)
      return 0
    number = Number(number)
    if (Number.isInteger(number)) {
      const decimal = 0
      const separator = ' '
      const decpoint = '.'
      const formatString = '#'

      let r = parseFloat(number)

      const exp10 = 10 ** decimal

      r = Math.round(r * exp10) / exp10

      const rr = Number(r).toFixed(decimal).toString().split('.')

      const b = rr[0].replace(/(\d{1,3}(?=(\d{3})+(?:\.\d|\b)))/g, `$1${separator}`)

      r = (rr[1] ? b + decpoint + rr[1] : b)

      return formatString.replace('#', String(r))
    }

    return 'Некорректное число'
  }

  const formatDecimalNumber = (number: any) => {
    if (!number) return 0
    number = Number(number)

    const decimal = 0
    const separator = ' '
    const decpoint = '.'
    const formatString = '#'

    let r = parseFloat(number)

    const exp10 = 10 ** decimal

    r = Math.round(r * exp10) / exp10

    const rr = Number(r).toFixed(decimal).toString().split('.')

    const b = rr[0].replace(
      /(\d{1,3}(?=(\d{3})+(?:\.\d|\b)))/g,
      `$1${separator}`,
    )

    r = rr[1] ? b + decpoint + rr[1] : b

    return formatString.replace('#', String(r))
  }

  const numberFixed = (profit: number, decimal: number) => {
    return profit.toFixed(decimal)
  }

  const formatDate = (dateString: string) => {
    const t = new Date(dateString)
    const hours = t.getHours()
    const minutes = `0${t.getMinutes()}`

    return `${(`0${t.getDate()}`).slice(-2)}/${(`0${Number(t.getMonth() + 1)}`).slice(-2)}/${t.getUTCFullYear()} ${hours}:${minutes.substr(-2)}`
  }

  const formatFileSize = (size: number) => {
    if (size === 0)
      return '0 Bytes'
    const k = 1024
    const dm = 2
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
    const i = Math.floor(Math.log(size) / Math.log(k))

    return `${parseFloat((size / k ** i).toFixed(dm))} ${sizes[i]}`
  }

  const formatPhone = (s: string, plus = true) => {
    const phone = s.replace(/[^0-9]/g, '')

    return phone.replace(/(\d{3})(\d{3})(\d{2})(\d{2})/g, '+7 $1 $2 $3 $4')
  }

  const formatHumanMonth = (month: number, lower = false) => {
    const titles = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Дек']

    return lower ? titles[month].toLowerCase() : titles[month]
  }

  const formatHumanGraduation = (number: number, titles: any) => {
    const cases = [2, 0, 1, 1, 1, 2]

    return `${titles[number % 100 > 4 && number % 100 < 20 ? 2 : cases[number % 10 < 5 ? number % 10 : 5]]}`
  }

  return {
    formatNumber,
    formatDate,
    numberFixed,
    formatFileSize,
    formatPhone,
    formatHumanMonth,
    formatHumanGraduation,
    formatDecimalNumber,
  }
}