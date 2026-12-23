# EXPIM Analytics

A prototype of an internal management analytics system for a company that sells on Ozon and Wildberries. It tracks purchases and sales, calculates the cost of goods sold by FIFO and shows profit, margin, expenses and the value of stock. Any figure can be traced back to the operations behind it. The interface is available in English and Russian, with a switch in the header.

## Run it locally

You need Node.js 22.13 or newer in the 22 line, or 24.11 or newer. No external database is required.

```bash
npm install
npm start
```

Open http://127.0.0.1:4310. The first start creates a SQLite database and fills it with the data from the assignment.

| Command            | What it does                                                 |
| ------------------ | ------------------------------------------------------------ |
| `npm run dev`      | Server and web app with reload, web on http://127.0.0.1:4311 |
| `npm run db:reset` | Restores the assignment data                                 |
| `npm test`         | Runs the tests                                               |
| `npm run check`    | Types, FSD boundaries, tests and build                       |

API documentation is at http://127.0.0.1:4310/docs. To use another port or database file, copy `server/.env.example` to `server/.env`. If the server does not start with a database from an earlier version, run `npm run db:reset`.

## How it works

```mermaid
flowchart TB
  subgraph web["web · React, Feature-Sliced Design"]
    app["app: router, providers, layout"]
    pages["pages: Overview, Operations"]
    features["features: add operation, period filter"]
    entities["entities: sale and its cost breakdown"]
    shared["shared: API client, i18n, UI, formatting"]
    app --> pages --> features --> entities --> shared
  end

  subgraph server["server · Fastify"]
    routes["routes/api + TypeBox schemas"]
    services["plugins/app: services and repositories"]
    fifo["domain/fifo: pure calculation"]
    external["plugins/external: TypeORM, env, Swagger, static"]
    routes --> services
    services --> fifo
    services --> external
  end

  shared -->|"REST, amounts in kopecks"| routes
  external --> db[("SQLite")]
```

When you add an operation, the server saves it and recalculates FIFO for that product in one transaction. If there is not enough stock, nothing is saved and the form explains why.

## Check the numbers

The assignment data should give:

|                        |     Revenue |        Cost |    Expenses |      Profit |    Margin |
| ---------------------- | ----------: | ----------: | ----------: | ----------: | --------: |
| Product A, Ozon        |     3,000 ₽ |     1,800 ₽ |       550 ₽ |       650 ₽ |     21.7% |
| Product A, Wildberries |     1,500 ₽ |     1,000 ₽ |       300 ₽ |       200 ₽ |     13.3% |
| Product B, Ozon        |     2,400 ₽ |     1,200 ₽ |       440 ₽ |       760 ₽ |     31.7% |
| **Total**              | **6,900 ₽** | **4,000 ₽** | **1,290 ₽** | **1,610 ₽** | **23.3%** |

Stock: one unit of A for 1,000 ₽ and three units of B for 1,800 ₽, 2,800 ₽ in total.

To see the recalculation, add a purchase of product A dated 1 December 2026: 1 unit at 500 ₽. The cost of the 5 December sale drops from 1,800 ₽ to 1,300 ₽.

## Where to look

- [`ARCHITECTURE.md`](ARCHITECTURE.md): system diagram, database structure and reasons behind the decisions
- [`docs/ANSWERS.md`](docs/ANSWERS.md): answers to part three
- [`server/src/domain/fifo.ts`](server/src/domain/fifo.ts): FIFO calculation
- [`server/sql/report.sql`](server/sql/report.sql): main report query
- [`server/src/entities`](server/src/entities): database tables as TypeORM entities
- [`server/src/migrations`](server/src/migrations): migrations generated from the entities
- [`server/test`](server/test): calculation and API tests

## Assumptions

- The assignment gives no year, so the data is dated 2026.
- Expenses in the assignment are totals for the whole sale, not per unit.
- A purchase is available for sales on the same day.
- The commission in the sale form is prefilled at 10%, the rate in the assignment data, and can be changed.
- Stock is shown as of the end of the selected period.
- Operations cannot be dated in the future.
- Date fields use the date format of the browser, not of the selected interface language.

## Limitations and next steps

Not included yet, in the order I would build it:

1. Editing and deleting operations, and a product filter in the operations list.
2. Returns. The table exists, but the calculation does not use it.
3. Expenses that do not belong to one sale, such as storage and fines.
4. Loading data from Ozon and Wildberries, with matching of product identifiers.
5. Sign-in and roles.
6. PostgreSQL and daily totals in a separate table for larger volumes.

"Today" is taken from the clock of the computer that runs the server. With a remote server in another time zone, the company's time zone will need to be a setting.
