type ErrorParams = Record<string, string | number>

export class ApiError extends Error {
  code: string
  status: number
  params: ErrorParams

  constructor(
    code: string,
    status: number,
    message = code,
    params: ErrorParams = {}
  ) {
    super(message)
    this.code = code
    this.status = status
    this.params = params
  }
}

type Params = Record<string, string | number | undefined>

const send = async (url: string, init?: RequestInit) => {
  try {
    return await fetch(url, init)
  } catch (error) {
    if (init?.signal?.aborted) throw error
    throw new ApiError('NETWORK', 0)
  }
}

const read = async <T>(response: Response): Promise<T> => {
  const body = await response.json().catch(() => null)
  if (!response.ok || body === null) {
    throw new ApiError(
      body?.code ?? 'BAD_RESPONSE',
      response.status,
      body?.message,
      body?.params
    )
  }
  return body
}

export const get = async <T>(
  path: string,
  params: Params = {},
  signal?: AbortSignal
) => {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) search.set(key, String(value))
  }
  const query = search.size > 0 ? `?${search}` : ''
  return read<T>(await send(`/api${path}${query}`, {signal}))
}

export const post = async <T>(path: string, body: unknown) =>
  read<T>(
    await send(`/api${path}`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(body)
    })
  )
