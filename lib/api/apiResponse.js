export function success(data, status = 200) {
  return Response.json(data, { status })
}

export function created(message, data = {}) {
  return Response.json({ message, ...data }, { status: 201 })
}

export function badRequest(message, errors = null) {
  return Response.json({ message, errors }, { status: 400 })
}

export function unauthorized(message = 'Brak dostępu') {
  return Response.json({ message }, { status: 401 })
}

export function forbidden(message = 'Brak uprawnień do wykonania tej operacji') {
  return Response.json({ message }, { status: 403 })
}

export function notFound(message = 'Nie znaleziono zasobu') {
  return Response.json({ message }, { status: 404 })
}

export function tooManyRequests(message = 'Zbyt wiele żądań. Odczekaj chwilę.') {
  return Response.json({ message }, { status: 429 })
}

export function serverError(message = 'Wystąpił błąd serwera') {
  return Response.json({ message }, { status: 500 })
}
