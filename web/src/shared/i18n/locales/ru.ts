import type {Translation} from '../translation'
import type {en} from './en'

export const ru: Translation<typeof en> = {
  documentTitle: 'EXPIM: прибыль и остатки',
  units_one: '{{count, number}}\u00a0шт.',
  units_few: '{{count, number}}\u00a0шт.',
  units_many: '{{count, number}}\u00a0шт.',
  sales_one: '{{count, number}}\u00a0продажа',
  sales_few: '{{count, number}}\u00a0продажи',
  sales_many: '{{count, number}}\u00a0продаж',
  batches_one: '{{count, number}}\u00a0партия',
  batches_few: '{{count, number}}\u00a0партии',
  batches_many: '{{count, number}}\u00a0партий',
  list: {
    showMore_one: 'Показать ещё {{count, number}}',
    showMore_few: 'Показать ещё {{count, number}}',
    showMore_many: 'Показать ещё {{count, number}}',
    shown: '{{shown, number}} из {{total, number}}',
    showAllProducts_one: 'Показать все {{count, number}} товар',
    showAllProducts_few: 'Показать все {{count, number}} товара',
    showAllProducts_many: 'Показать все {{count, number}} товаров',
    showFewer: 'Свернуть',
    losingOutside_one:
      'Ещё {{count, number}} товар вне первой десятки приносит убыток',
    losingOutside_few:
      'Ещё {{count, number}} товара вне первой десятки приносят убыток',
    losingOutside_many:
      'Ещё {{count, number}} товаров вне первой десятки приносят убыток'
  },
  common: {
    loading: 'Загружаем…',
    loadingData: 'Загружаем данные',
    loadFailed: 'Не удалось загрузить данные',
    retry: 'Повторить',
    close: 'Закрыть',
    cancel: 'Отмена',
    saving: 'Сохраняем…',
    select: 'Выберите',
    showAll: 'Показать всё время',
    total: 'Итого',
    amount: 'Сумма',
    comparison: 'Сравнение',
    date: 'Дата',
    product: 'Товар',
    marketplace: 'Площадка',
    sold: 'Продано',
    quantity: 'Количество',
    unitsSuffix: 'шт.'
  },
  nav: {
    label: 'Разделы',
    overview: 'Обзор',
    operations: 'Операции'
  },
  language: {
    label: 'Язык',
    en: 'EN, английский',
    ru: 'RU, русский'
  },
  metrics: {
    revenue: 'Выручка',
    cogs: 'Себестоимость',
    commission: 'Комиссия',
    logistics: 'Логистика',
    ads: 'Реклама',
    expenses: 'Расходы',
    profit: 'Прибыль',
    loss: 'Убыток',
    margin: 'Маржинальность'
  },
  period: {
    label: 'Период',
    all: 'Всё время',
    month: 'Этот месяц',
    week: 'Последние 7 дней',
    custom: 'Свои даты',
    from: 'с',
    to: 'по',
    start: 'С даты',
    end: 'По дату',
    reversed: 'Начало позже конца'
  },
  kpi: {
    profitNote: 'после себестоимости и расходов',
    revenueNote: 'продано {{units}}',
    expensesNote: '{{percent}} выручки',
    marginNote: 'прибыль ÷ выручка',
    noRevenue: 'нет выручки'
  },
  explain: {
    revenue: 'Продано {{units}}',
    cogs: 'Себестоимость {{units}}: первыми списываются самые старые партии',
    expenses:
      'Комиссия {{commission}} + логистика {{logistics}} + реклама {{ads}}',
    profit:
      'Выручка {{revenue}} − себестоимость {{cogs}} − расходы {{expenses}}',
    margin: 'Прибыль {{profit}} ÷ выручка {{revenue}}',
    share: '{{percent}} от выручки {{revenue}}'
  },
  overview: {
    bridge: 'Как сложилась прибыль',
    bridgeNote: 'Сумма и доля от выручки',
    profitBy: {
      day: 'Прибыль по дням продаж',
      week: 'Прибыль по неделям продаж',
      month: 'Прибыль по месяцам продаж'
    },
    bucket: {
      day: 'День: {{date}}',
      week: 'Неделя с {{date}}',
      month: 'Месяц: {{date}}'
    },
    products: 'Какие товары приносят прибыль',
    productsLabel: 'Прибыль по товарам',
    productColumn: 'Товар и площадка',
    marketplaces: 'Прибыль по площадкам',
    noSales: 'Продаж пока нет',
    noSalesHint:
      'Добавьте поступление товара, затем первую продажу. Прибыль посчитается сама.',
    noSalesInPeriod: 'За этот период продаж не было'
  },
  expenses: {
    title: 'На что уходят расходы',
    top: '{{type}}: {{percent}} всех расходов',
    byType: 'Расходы по видам',
    type: 'Вид расхода',
    highest: 'Где расходы выше всего',
    ofRevenue: 'От выручки'
  },
  stock: {
    title: 'Деньги в остатках',
    note: 'По закупочной цене, {{date}}',
    today: 'на сегодня',
    onDate: 'на {{date}}',
    empty: 'На складе пусто',
    byProduct: 'Остатки по товарам',
    batches: 'Партии',
    batchesOf: 'Партии: {{product}}',
    batch: 'Партия',
    left: 'Осталось',
    unitCost: 'Закупочная цена',
    allProducts: 'Все товары',
    formula: 'Остаток партии × закупочная цена за штуку: {{units}} {{date}}',
    remaining: '{{remaining, number}} из {{units}}'
  },
  salesPanel: {
    allSales: 'Все продажи за период',
    label: 'Продажи, из которых сложилась сумма',
    sale: 'Продажа',
    quantityPrice: 'Кол-во × цена'
  },
  breakdown: {
    batches: 'Из каких партий списан товар',
    batch: 'Партия от {{date}}',
    profit: 'Как получилась прибыль',
    margin: 'маржинальность {{percent}}'
  },
  operations: {
    kind: 'Вид операций',
    sales: 'Продажи',
    purchases: 'Поступления',
    noSales: 'Продаж нет',
    noPurchases: 'Поступлений нет',
    saleDetails: 'Расчёт продажи: {{product}}, {{marketplace}}, {{date}}',
    bought: 'Поступило',
    unitCost: 'Закупочная цена за штуку',
    leftNow: 'Осталось сейчас',
    perUnit: '{{price}} за шт.'
  },
  saved: {
    purchase:
      'Поступление добавлено: {{product}}, {{units}} по {{price}}, {{date}}.',
    sale: 'Продажа добавлена: {{product}}, {{marketplace}}, {{units}} на {{amount}}, {{date}}.',
    outside:
      'Дата не входит в выбранный период, поэтому операции нет в списках на экране.',
    hide: 'Скрыть'
  },
  form: {
    addPurchase: 'Добавить поступление',
    addSale: 'Добавить продажу',
    newPurchase: 'Новое поступление',
    newSale: 'Новая продажа',
    newProduct: 'Новый товар…',
    productName: 'Название нового товара',
    unitCost: 'Закупочная цена за штуку',
    unitPrice: 'Цена за штуку',
    purchaseTotal: 'Сумма поступления',
    saleTotal: 'Сумма продажи',
    noProducts: 'Товаров пока нет. Сначала добавьте поступление.',
    saleExpenses: 'Расходы на всю продажу',
    commissionHint: '10 % от суммы, можно изменить',
    commissionReset: 'Вернуть 10 %'
  },
  validation: {
    date: 'Укажите дату',
    pastDate: 'Дата не может быть раньше {{date}}',
    futureDate: 'Дата не может быть в будущем',
    product: 'Выберите товар',
    productName: 'Введите название',
    marketplace: 'Выберите площадку',
    quantity: 'Целое число больше нуля',
    money: 'Сумма в рублях, например 1 500,50',
    maxQuantity: 'Не больше {{max, number}}',
    maxPrice: 'Не больше {{amount}}',
    maxExpense: 'Не больше {{amount}}',
    maxName: 'Не длиннее {{max, number}} символов'
  },
  fields: {
    date: 'Дата',
    from: 'Начало периода',
    to: 'Конец периода',
    productId: 'Товар',
    productName: 'Название нового товара',
    marketplaceId: 'Площадка',
    quantity: 'Количество',
    unitCost: 'Закупочная цена за штуку',
    unitPrice: 'Цена за штуку',
    commission: 'Комиссия',
    logistics: 'Логистика',
    ads: 'Реклама'
  },
  errors: {
    NETWORK: 'Сервер не отвечает. Проверьте, что он запущен.',
    BAD_RESPONSE: 'Сервер ответил ошибкой {{status}}.',
    INSUFFICIENT_STOCK:
      'Не хватает остатка: {{product}}, продажа {{date}}. Нужно {{requested}}, а в наличии {{available}} на эту дату.',
    FUTURE_DATE: 'Дата не может быть в будущем',
    INVALID_PERIOD: 'Начало периода позже конца',
    PRODUCT_NOT_FOUND: 'Товар не найден',
    MARKETPLACE_NOT_FOUND: 'Площадка не найдена',
    VALIDATION_ERROR: 'Проверьте поле: {{field}}',
    BAD_REQUEST: 'Неверный запрос. Проверьте введённые данные.',
    NOT_FOUND: 'Ничего не найдено',
    INTERNAL_ERROR: 'Внутренняя ошибка сервера'
  }
}
