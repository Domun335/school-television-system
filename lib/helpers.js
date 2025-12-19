export const fetcher = (url) => fetch(url).then((res) => res.json())
export const mutator = (url, { arg: { id, data } }) => {
  return fetch(`${url}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).then((res) => {
    return res
  })
}
