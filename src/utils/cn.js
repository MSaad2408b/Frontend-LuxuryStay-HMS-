export const cn = (...values) => values.filter(Boolean).join(' ')

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (!error) return fallback
  if (typeof error === 'string') return error
  const data = error.response?.data
  if (data?.errors?.length) return data.errors[0].message
  if (data?.message) return data.message
  if (error.code === 'ERR_NETWORK') return 'Cannot reach the API. Is the backend running?'
  return error.message || fallback
}

export const fieldErrors = (error) => {
  const list = error?.response?.data?.errors
  if (!Array.isArray(list)) return {}
  return list.reduce((acc, item) => {
    if (item?.field) acc[item.field] = item.message
    return acc
  }, {})
}
