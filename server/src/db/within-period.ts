import {Between, LessThanOrEqual, MoreThanOrEqual} from 'typeorm'

export interface Period {
  from?: string
  to?: string
}

export function withinPeriod({from, to}: Period) {
  if (from && to) {
    return {date: Between(from, to)}
  }
  if (from) {
    return {date: MoreThanOrEqual(from)}
  }
  if (to) {
    return {date: LessThanOrEqual(to)}
  }
  return {}
}
