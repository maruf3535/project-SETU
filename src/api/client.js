// Talks to the Setu API on the same address as the site. `code` on an error is stable and translated in i18n (account.errors).
export class ApiError extends Error {
  constructor(status, code, extra = {}) {
    super(code)
    this.status = status
    this.code = code
    this.fields = extra.fields
  }
}

export async function api(method, path, body) {
  let response
  try {
    response = await fetch(`/api/${path}`, {
      method,
      credentials: 'same-origin',
      headers: body === undefined ? undefined : { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(20_000),
    })
  } catch {
    throw new ApiError(0, 'offline')
  }
  if (response.status === 204) return null
  const data = await response.json().catch(() => null)
  // A static copy of the site answers /api with a web page, which means there is no API there
  if (!data) throw new ApiError(response.status, 'offline')
  if (!response.ok) throw new ApiError(response.status, data.error?.code ?? 'server_error', data.error)
  return data
}

// Sends a file as it is; the server checks what kind it really is
export async function uploadFile(purpose, file) {
  let response
  try {
    response = await fetch(`/api/files/${purpose}?name=${encodeURIComponent(file.name)}`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/octet-stream' },
      body: file,
      signal: AbortSignal.timeout(90_000),
    })
  } catch {
    throw new ApiError(0, 'offline')
  }
  if (response.status === 413) throw new ApiError(413, 'file_too_big')
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) throw new ApiError(response.status, data?.error?.code ?? 'server_error', data?.error)
  return data
}

export const fileUrl = (id) => `/api/files/${id}`
