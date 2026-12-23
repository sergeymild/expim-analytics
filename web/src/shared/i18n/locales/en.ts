export const en = {
  documentTitle: 'EXPIM: profit and stock',
  units_one: '{{count, number}}\u00a0unit',
  units_other: '{{count, number}}\u00a0units',
  sales_one: '{{count, number}}\u00a0sale',
  sales_other: '{{count, number}}\u00a0sales',
  batches_one: '{{count, number}}\u00a0batch',
  batches_other: '{{count, number}}\u00a0batches',
  list: {
    showMore_one: 'Show {{count, number}} more',
    showMore_other: 'Show {{count, number}} more',
    shown: '{{shown, number}} of {{total, number}}',
    showAllProducts_one: 'Show all {{count, number}} products',
    showAllProducts_other: 'Show all {{count, number}} products',
    showFewer: 'Show fewer',
    losingOutside_one:
      '{{count, number}} more product outside the top 10 loses money',
    losingOutside_other:
      '{{count, number}} more products outside the top 10 lose money'
  },
  common: {
    loading: 'Loading…',
    loadingData: 'Loading data',
    loadFailed: 'Could not load the data',
    retry: 'Try again',
    close: 'Close',
    cancel: 'Cancel',
    saving: 'Saving…',
    select: 'Select',
    showAll: 'Show all time',
    total: 'Total',
    amount: 'Amount',
    comparison: 'Comparison',
    date: 'Date',
    product: 'Product',
    marketplace: 'Marketplace',
    sold: 'Sold',
    quantity: 'Quantity',
    unitsSuffix: 'units'
  },
  nav: {
    label: 'Sections',
    overview: 'Overview',
    operations: 'Operations'
  },
  language: {
    label: 'Language',
    en: 'EN, English',
    ru: 'RU, Russian'
  },
  metrics: {
    revenue: 'Revenue',
    cogs: 'Cost of goods sold',
    commission: 'Commission',
    logistics: 'Logistics',
    ads: 'Advertising',
    expenses: 'Expenses',
    profit: 'Profit',
    loss: 'Loss',
    margin: 'Margin'
  },
  period: {
    label: 'Period',
    all: 'All time',
    month: 'This month',
    week: 'Last 7 days',
    custom: 'Custom dates',
    from: 'from',
    to: 'to',
    start: 'From date',
    end: 'To date',
    reversed: 'The start is later than the end'
  },
  kpi: {
    profitNote: 'after cost of goods and expenses',
    revenueNote: '{{units}} sold',
    expensesNote: '{{percent}} of revenue',
    marginNote: 'profit ÷ revenue',
    noRevenue: 'no revenue'
  },
  explain: {
    revenue: '{{units}} sold',
    cogs: 'Purchase cost of {{units}}: the oldest batches are used first',
    expenses:
      'Commission {{commission}} + logistics {{logistics}} + advertising {{ads}}',
    profit:
      'Revenue {{revenue}} − cost of goods sold {{cogs}} − expenses {{expenses}}',
    margin: 'Profit {{profit}} ÷ revenue {{revenue}}',
    share: '{{percent}} of revenue {{revenue}}'
  },
  overview: {
    bridge: 'How profit is made up',
    bridgeNote: 'Amount and share of revenue',
    profitBy: {
      day: 'Profit by sales day',
      week: 'Profit by sales week',
      month: 'Profit by sales month'
    },
    bucket: {
      day: 'Day: {{date}}',
      week: 'Week from {{date}}',
      month: 'Month: {{date}}'
    },
    products: 'Which products are profitable',
    productsLabel: 'Profit by product',
    productColumn: 'Product and marketplace',
    marketplaces: 'Profit by marketplace',
    noSales: 'No sales yet',
    noSalesHint:
      'Add a purchase, then the first sale. Profit is calculated automatically.',
    noSalesInPeriod: 'No sales in this period'
  },
  expenses: {
    title: 'Where expenses go',
    top: '{{type}}: {{percent}} of all expenses',
    byType: 'Expenses by type',
    type: 'Expense type',
    highest: 'Highest expenses',
    ofRevenue: 'Of revenue'
  },
  stock: {
    title: 'Stock value',
    note: 'At purchase cost, {{date}}',
    today: 'as of today',
    onDate: 'as of {{date}}',
    empty: 'No stock left',
    byProduct: 'Stock by product',
    batches: 'Batches',
    batchesOf: 'Batches: {{product}}',
    batch: 'Batch',
    left: 'Left',
    unitCost: 'Unit cost',
    allProducts: 'All products',
    formula: 'Units left in each batch × unit cost: {{units}} {{date}}',
    remaining: '{{remaining, number}} of {{units}}'
  },
  salesPanel: {
    allSales: 'All sales in the period',
    label: 'Sales that make up this amount',
    sale: 'Sale',
    quantityPrice: 'Quantity × price'
  },
  breakdown: {
    batches: 'Batches used',
    batch: 'Batch of {{date}}',
    profit: 'How profit is calculated',
    margin: 'margin {{percent}}'
  },
  operations: {
    kind: 'Operation type',
    sales: 'Sales',
    purchases: 'Purchases',
    noSales: 'No sales',
    noPurchases: 'No purchases',
    saleDetails: 'Sale details: {{product}}, {{marketplace}}, {{date}}',
    bought: 'Bought',
    unitCost: 'Unit cost',
    leftNow: 'Left now',
    perUnit: '{{price}} per unit'
  },
  saved: {
    purchase: 'Purchase added: {{product}}, {{units}} at {{price}}, {{date}}.',
    sale: 'Sale added: {{product}}, {{marketplace}}, {{units}} for {{amount}}, {{date}}.',
    outside:
      'The date is outside the selected period, so the operation is not in the lists on screen.',
    hide: 'Hide'
  },
  form: {
    addPurchase: 'Add purchase',
    addSale: 'Add sale',
    newPurchase: 'New purchase',
    newSale: 'New sale',
    newProduct: 'New product…',
    productName: 'New product name',
    unitCost: 'Unit cost',
    unitPrice: 'Unit price',
    purchaseTotal: 'Purchase total',
    saleTotal: 'Sale total',
    noProducts: 'No products yet. Add a purchase first.',
    saleExpenses: 'Expenses for the whole sale',
    commissionHint: '10% of the total, editable',
    commissionReset: 'Back to 10%'
  },
  validation: {
    date: 'Enter a date',
    pastDate: 'The date cannot be before {{date}}',
    futureDate: 'The date cannot be in the future',
    product: 'Select a product',
    productName: 'Enter a name',
    marketplace: 'Select a marketplace',
    quantity: 'Enter a whole number above zero',
    money: 'Enter an amount in roubles, like 1,500.50',
    maxQuantity: 'Enter {{max, number}} or less',
    maxPrice: 'Enter {{amount}} or less',
    maxExpense: 'Enter {{amount}} or less',
    maxName: 'Use {{max, number}} characters or fewer'
  },
  fields: {
    date: 'Date',
    from: 'Period start',
    to: 'Period end',
    productId: 'Product',
    productName: 'New product name',
    marketplaceId: 'Marketplace',
    quantity: 'Quantity',
    unitCost: 'Unit cost',
    unitPrice: 'Unit price',
    commission: 'Commission',
    logistics: 'Logistics',
    ads: 'Advertising'
  },
  errors: {
    NETWORK: 'The server is not responding. Check that it is running.',
    BAD_RESPONSE: 'The server returned error {{status}}.',
    INSUFFICIENT_STOCK:
      'Not enough stock for the {{date}} sale of {{product}}: {{requested}} needed, {{available}} available.',
    FUTURE_DATE: 'The date cannot be in the future',
    INVALID_PERIOD: 'The start of the period is later than its end',
    PRODUCT_NOT_FOUND: 'Product not found',
    MARKETPLACE_NOT_FOUND: 'Marketplace not found',
    VALIDATION_ERROR: 'Check this field: {{field}}',
    BAD_REQUEST: 'The request is invalid. Check the data you entered.',
    NOT_FOUND: 'Nothing found',
    INTERNAL_ERROR: 'Something went wrong on the server'
  }
} as const
