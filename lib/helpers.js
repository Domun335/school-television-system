export const fetcher = (url) => fetch(url).then((res) => res.json())
export const mutator = (url, { arg: { id, data, method } }) => {
  return fetch(id ? `${url}/${id}` : url, {
    method: method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).then((res) => {
    return res
  })
}
