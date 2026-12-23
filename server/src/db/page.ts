export interface Page {
  limit: number
  offset: number
}

export function toPage({limit = 50, offset = 0}) {
  return {limit, offset}
}
