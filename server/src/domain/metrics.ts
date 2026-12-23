export interface Amounts {
  quantity: number
  revenue: number
  cogs: number
  commission: number
  logistics: number
  ads: number
}

export function toMetrics(amounts: Amounts) {
  const expenses = amounts.commission + amounts.logistics + amounts.ads
  const profit = amounts.revenue - amounts.cogs - expenses
  return {
    quantity: amounts.quantity,
    revenue: amounts.revenue,
    cogs: amounts.cogs,
    commission: amounts.commission,
    logistics: amounts.logistics,
    ads: amounts.ads,
    expenses,
    profit,
    margin: amounts.revenue === 0 ? null : profit / amounts.revenue
  }
}

export function sumMetrics(list: Amounts[]) {
  const total: Amounts = {
    quantity: 0,
    revenue: 0,
    cogs: 0,
    commission: 0,
    logistics: 0,
    ads: 0
  }
  for (const item of list) {
    total.quantity += item.quantity
    total.revenue += item.revenue
    total.cogs += item.cogs
    total.commission += item.commission
    total.logistics += item.logistics
    total.ads += item.ads
  }
  return toMetrics(total)
}
