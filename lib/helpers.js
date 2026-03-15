export const fetcher = (url) => fetch(url).then((res) => res.json())
export const mutator = async (url, { arg: { id, data, method } }) => {
  console.log(url)
  console.log(id)
  console.log(data)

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
