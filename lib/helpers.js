export const fetcher = async (url) => {
  const res = await fetch(url)
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}))
    const error = new Error(
      typeof errorData?.message === 'string'
        ? errorData.message
        : 'Wystąpił błąd podczas pobierania danych',
    )
    error.status = res.status
    error.info = errorData
    throw error
  }
  return res.json()
}

export const mutator = async (url, { arg: { id, data, method } }) => {
  const targetUrl = id ? `${url}/${id}` : url

  const headers = {}

  if (!(data instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }

  const response = await fetch(targetUrl, {
    method: method || 'POST',
    headers: headers,
    body: data instanceof FormData ? data : JSON.stringify(data),
  })

  return response
}
