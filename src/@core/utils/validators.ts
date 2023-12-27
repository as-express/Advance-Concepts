import { isEmpty, isEmptyArray, isNullOrUndefined } from './index'

// 👉 Required Validator
export const requiredValidator = (value: unknown) => {
  if (isNullOrUndefined(value) || isEmptyArray(value) || value === false)
    return 'Обязательное поле'

  return !!String(value).trim().length || 'Обязательное поле'
}

export const requiredValidatorOnlyEnabled = (value: unknown, enabled: boolean) => {
  if (!enabled)
    return true
  if (isNullOrUndefined(value) || isEmptyArray(value) || value === false)
    return 'Обязательное поле'

  return !!String(value).trim().length || 'Обязательное поле'
}

// 👉 Email Validator
export const emailValidator = (value: unknown) => {
  if (isEmpty(value))
    return true

  const re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/

  if (Array.isArray(value))
    return value.every(val => re.test(String(val))) || 'Некорректная эл. почта'

  return re.test(String(value)) || 'Некорректная эл. почта'
}

// 👉 Password Validator
export const passwordValidator = (password: string) => {
  const regExp = /(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%&*()]).{8,}/

  const validPassword = regExp.test(password)

  return (
    // eslint-disable-next-line operator-linebreak
    validPassword ||
    'Field must contain at least one uppercase, lowercase, special character and digit with min 8 chars'
  )
}

// 👉 Confirm Password Validator
export const confirmedValidator = (value: string, target: string) =>

  value === target || 'Пароли не совпадают'

// 👉 Between Validator
export const betweenValidator = (value: unknown, min: number, max: number) => {
  const valueAsNumber = Number(value)

  return (Number(min) <= valueAsNumber && Number(max) >= valueAsNumber) || `Укажите значение от ${min} до ${max}`
}

export const minValidator = (value: unknown, min: number) => {
  return Number(value) >= min || `Минимальное значение ${min}`
}

export const maxValidator = (value: unknown, max: number) => {
  return Number(value) <= max || `Максимальное значение ${max}`
}

// 👉 Integer Validator
export const integerValidator = (value: unknown) => {
  if (isEmpty(value))
    return true

  if (Array.isArray(value))
    return value.every(val => /^-?[0-9]+$/.test(String(val))) || 'Значение должно быть числом'

  return /^-?[0-9]+$/.test(String(value)) || 'Значение должно быть числом'
}

// 👉 Regex Validator
export const regexValidator = (value: unknown, regex: RegExp | string): string | boolean => {
  if (isEmpty(value))
    return true

  let regeX = regex
  if (typeof regeX === 'string')
    regeX = new RegExp(regeX)

  if (Array.isArray(value))
    return value.every(val => regexValidator(val, regeX))

  return regeX.test(String(value)) || 'The Regex field format is invalid'
}

// 👉 Alpha Validator
export const alphaValidator = (value: unknown) => {
  if (isEmpty(value))
    return true

  return /^[A-Z]*$/i.test(String(value)) || 'The Alpha field may only contain alphabetic characters'
}

// 👉 URL Validator
export const urlValidator = (value: unknown) => {
  if (isEmpty(value))
    return true

  const re = /^(http[s]?:\/\/){0,1}(www\.){0,1}[a-zA-Z0-9\.\-]+\.[a-zA-Z]{2,5}[\.]{0,1}/

  return re.test(String(value)) || 'URL некорректный'
}

// 👉 Length Validator
export const lengthValidator = (value: unknown, length: number) => {
  if (isEmpty(value))
    return true

  return String(value).length === length || `Должно быть ${length} символов`
}
export const minLengthValidator = (value: unknown, length: number) => {
  return String(value).length >= length || `Минимум ${length} символов`
}

// 👉 Alpha-dash Validator
export const alphaDashValidator = (value: unknown) => {
  if (isEmpty(value))
    return true

  const valueAsString = String(value)

  return /^[0-9A-Z_-]*$/i.test(valueAsString) || 'All Character are not valid'
}

export const phoneValidator = (value: string) => {
  const firstValue = value.substring(0, 3)
  const codes = ['700', '701', '702', '703', '704', '705', '706', '707', '708', '709', '747', '771', '750', '775', '776', '777', '778']
  if (!codes.includes(firstValue))
    return 'Номер телефона некорректный'

  if (value.length !== 10)
    return 'Номер телефона должен состоять из 10 символов'

  return true
}

export const selectedIdValidator = (value: string | number) => {
  if (!value)
    return 'Обязательное поле'

  return true
}

export const marginTypeValidator = (marginType: string, margin: number) => {
  if (margin < 0)
    return 'Значение должно быть больше 0'
  if (marginType === 'marginPercent' && margin > 50)
    return 'Маржа не может быть больше 50%. Используйте наценку в процентах'

  if (marginType === 'markupPercent' && (margin < 0 || margin > 5000))
    return 'Наценка в процентах может быть от 0 до 5000'

  if (marginType === 'markupPercent' && (margin < 0 || margin > 5000))
    return 'Наценка в процентах может быть от 0 до 5000'

  return true
}
