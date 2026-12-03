import type { Category } from '../types'
import { isObject, MAX_MESSAGE_LENGTH, parseGeneratedBrief, type GeneratedBrief } from './generation-contract'

const TIMEOUT_MS = 25_000
const ERROR_MESSAGES: Record<string, string> = {
  api_unconfigured: 'The Worker is missing its Groq key or model. Check the Worker configuration and restart it.',
  api_unavailable: 'The Worker could not check its rate limit. Check the Worker logs and retry.',
  origin_denied: 'This site is not allowed by the Worker. Check ALLOWED_ORIGINS.',
  wrong_endpoint: 'The generation endpoint was not found. Check that VITE_API_URL ends in /api/generate.',
  invalid_method: 'The generation endpoint rejected the request method. Check VITE_API_URL.',
  invalid_input: 'Enter a client message and select a valid project category.',
  input_too_large: 'The client message is too large. Shorten it and try again.',
  rate_limited: 'Clario has reached its request limit. Wait a minute and try again.',
  provider_rate_limited: 'Groq has reached its rate limit. Wait a minute and try again.',
  provider_auth: 'Groq rejected the Worker key. Update GROQ_API_KEY and restart the local Worker.',
  provider_config: 'Groq rejected the model or request configuration. Check GROQ_MODEL and the Worker logs.',
  provider_unavailable: 'Groq could not process the request. Try again shortly.',
  provider_unreachable: 'The Worker cannot connect to Groq. Check its network access and logs, then retry.',
  provider_timeout: 'Groq took too long to respond. Try again or shorten the client message.',
  model_output_truncated: 'Groq hit its response limit. Shorten the client message and retry.',
  invalid_model_output: 'Groq returned a brief Clario could not validate. Try again.',
}

function responseError(status: number, data: unknown) {
  const code = isObject(data) && typeof data.code === 'string' ? data.code : ''
  const requestId = isObject(data) && typeof data.requestId === 'string' && /^[0-9a-f-]{36}$/i.test(data.requestId)
    ? data.requestId : ''
  const fallback: Record<number, string> = {
    404: ERROR_MESSAGES.wrong_endpoint,
    413: ERROR_MESSAGES.input_too_large,
    429: ERROR_MESSAGES.provider_rate_limited,
    504: ERROR_MESSAGES.provider_timeout,
  }
  const message = Object.prototype.hasOwnProperty.call(ERROR_MESSAGES, code) ? ERROR_MESSAGES[code]
    : fallback[status] ?? 'The brief API returned an unexpected error. Check the Worker logs and retry.'
  return new Error(requestId ? `${message} Reference: ${requestId}` : message)
}

export async function generateBrief(input: string, category: Category): Promise<GeneratedBrief> {
  if (input.length > MAX_MESSAGE_LENGTH) {
    throw new Error(`Keep the client message within ${MAX_MESSAGE_LENGTH} characters.`)
  }

  const endpoint = import.meta.env.VITE_API_URL?.trim()
  if (!endpoint) throw new Error('AI generation is not configured. Set VITE_API_URL or enable Demo mode in Settings.')

  const signal = AbortSignal.timeout(TIMEOUT_MS)
  let response: Response
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input, category }),
      signal,
      credentials: 'omit',
    })
  } catch {
    throw new Error(signal.aborted ? 'Generation timed out. Try again.' : 'Could not reach the brief API. Check that the Worker is running and that VITE_API_URL and ALLOWED_ORIGINS match your setup.')
  }

  let data: unknown
  try {
    data = await response.json()
  } catch {
    if (signal.aborted) throw new Error('Generation timed out. Try again.')
    if (!response.ok) throw responseError(response.status, null)
    throw new Error('The brief API returned an invalid response. Check VITE_API_URL and try again.')
  }
  if (!response.ok) throw responseError(response.status, data)
  const result = parseGeneratedBrief(data)
  if (!result) throw new Error('The brief API returned an invalid brief. Try again.')
  return result
}
