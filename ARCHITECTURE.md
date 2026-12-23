# Architecture

This document answers part one of the assignment: entities, database structure, relationships, marketplace integration and adding new modules. It says explicitly what already works in the prototype and what is planned.

## System diagram

Solid arrows work in the prototype. Dashed arrows show the next stage.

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
    routes --> services --> fifo
  end

  db[("SQLite, later PostgreSQL")]
  shared -->|"REST, amounts in kopecks"| routes
  services --> db

  ozon["Ozon Seller API"] -.-> connectors
  wb["Wildberries API"] -.-> connectors
  connectors["Marketplace connectors"] -.-> raw[("Raw responses")]
  raw -.-> normalize["Normalization and upsert"]
  normalize -.-> services
  services -.->|"events"| modules["New modules: warehouse, finance, AI agents"]
```

## Data model

```mermaid
erDiagram
  products ||--o{ product_listings : "is listed as"
  marketplaces ||--o{ product_listings : "contains"
  products ||--o{ purchases : "is purchased in"
  products ||--o{ sales : "is sold in"
  marketplaces ||--o{ sales : "hosts"
  sales ||--o{ expenses : "has"
  sales ||--o{ returns : "may have"
  sales ||--o{ fifo_allocations : "gets its cost from"
  purchases ||--o{ fifo_allocations : "is used up by"

  products {
    int id PK
    text sku
    text name
    text normalized_name
  }
  marketplaces {
    text id PK
    text name
  }
  product_listings {
    int id PK
    int product_id FK
    text marketplace_id FK
    text external_id
  }
  purchases {
    int id PK
    int product_id FK
    text date
    int quantity
    int unit_cost
  }
  sales {
    int id PK
    int product_id FK
    text marketplace_id FK
    text external_id
    text date
    int quantity
    int unit_price
  }
  expenses {
    int id PK
    int sale_id FK
    text type
    int amount
  }
  returns {
    int id PK
    int sale_id FK
    text external_id
    text date
    int quantity
    int amount
  }
  fifo_allocations {
    int id PK
    int sale_id FK
    int purchase_id FK
    int quantity
    int unit_cost
  }
```

The tables are described as TypeORM entities in `server/src/entities`, and the migrations in `server/src/migrations` are generated from them. The main report query is written in SQL: `server/sql/report.sql`.

## How purchases, sales and money are connected

1. Each purchase is a separate batch with its own price, so a product can be bought any number of times at different prices.
2. A sale refers to an internal product and a marketplace. Ozon and Wildberries identifiers live in `product_listings` and are not used beyond data import.
3. `fifo_allocations` connects a sale to batches: how many units were taken and at what price. The sum of these rows is the cost of the sale.
4. Expenses belong to a sale and have a type. A new kind of expense is stored as rows, and the `sale_metrics` view and the report are extended to show it. The database accepts only known types, so an expense can never be left out of the report unnoticed.
5. Profit is not stored. A query derives it from sales, allocations and expenses, so any figure can be traced back to operations.

In the assignment data, the first sale of product A takes one unit at 800 ₽ and one at 1,000 ₽, so its cost is 1,800 ₽.

## Adding an operation

```mermaid
sequenceDiagram
  participant U as Owner
  participant W as web
  participant S as server
  participant D as Database
  U->>W: New purchase or sale
  W->>S: POST /api/purchases or /api/sales
  S->>S: Validate against the schema
  S->>D: BEGIN, insert the operation
  S->>D: Read the product's batches and sales
  S->>S: Recalculate FIFO
  alt Enough stock
    S->>D: Replace allocations, COMMIT
    S-->>W: 201
    W->>S: Request the report again
  else Not enough stock
    S->>D: ROLLBACK
    S-->>W: 409 with the reason
  end
```

FIFO is recalculated for the product from the date of the new operation, so a backdated operation correctly changes the cost of later sales, and earlier sales are not touched. The report period only selects from finished results.

## Ozon and Wildberries integration

The prototype does not include it. The database already has marketplace identifiers of products and unique external identifiers of sales and returns. The tables still to be added are listed below.

- **One connector per marketplace.** They share one interface, "get operations for a period". Authorization, pagination, rate limits and retries with growing delays stay inside.
- **Raw responses are saved before processing.** If a parsing rule turns out to be wrong, the data can be processed again without another download.
- **Normalization.** An external identifier is matched to a product through `product_listings`. Unknown identifiers go to a matching queue instead of being lost.
- **Repeated imports.** The unique key `(marketplace_id, external_id)` and an upsert prevent duplicates.
- **Backdated changes.** Every scheduled run rereads the last few weeks. Changed operations are updated, and FIFO is recalculated for the affected products.
- **Reconciliation.** Totals for a period are compared with the marketplace's financial report, and any difference is shown in the interface.

### Planned tables

| Table                | Purpose                                                                                                    |
| -------------------- | ---------------------------------------------------------------------------------------------------------- |
| `raw_imports`        | Raw marketplace responses with the time and period of the request                                          |
| `import_cursors`     | How far each type of data has been loaded from each marketplace                                            |
| `operation_versions` | Previous versions of operations that a marketplace has changed                                             |
| `account_expenses`   | Storage, fines and advertising that do not belong to one sale, with a rule for allocating them to products |
| `closed_periods`     | Closed months, after which changes are recorded as adjustments                                             |

Returns also need a link to the batch the product goes back to, and a decision on its cost.

## Adding new modules

The server is a modular monolith. A domain consists of entities with a migration, a request schema, a plugin in `plugins/app` and a folder in `routes/api`. `@fastify/autoload` picks up the plugin and the routes. The entities and the migration are added to the list in `src/db/data-source.ts`. The code of other domains does not change.

- Modules share products, marketplaces and operations, and keep their own data in their own tables.
- A module does not write to another module's tables. It calls the service that owns them.
- Background reactions can use events such as "purchase created" and "cost recalculated", saved in the same transaction (an outbox).
- AI agents use the same API: they read reports and suggest actions for a person to approve.

## Decisions

| Decision                                                                     | Why                                                                                             | Trade-off                                                                                                                                              |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Money as whole kopecks                                                       | No rounding errors from fractional numbers                                                      | Conversion to roubles in the interface                                                                                                                 |
| FIFO allocations are stored                                                  | Fast reports and a ready breakdown                                                              | Recalculation on every write                                                                                                                           |
| Recalculation from the date of the operation                                 | Correct for backdated operations and fast for recent ones                                       | An operation far in the past still recalculates everything after it                                                                                    |
| FIFO is a pure function                                                      | Can be tested without a database or HTTP                                                        | Needs a layer that reads and writes the data                                                                                                           |
| The server returns an error code and parameters, the web app builds the text | Errors appear in the interface language                                                         | Both sides must know the list of codes                                                                                                                 |
| TypeORM for tables, migrations and ordinary queries, SQL for the report      | Typed queries, and the schema is described in one place. Grouping and totals are clearer in SQL | Queries are asynchronous                                                                                                                               |
| One queue for database operations                                            | TypeORM uses one SQLite connection, and parallel transactions would mix in it                   | Requests to the database run one at a time, and a write waits up to 5 seconds for another process. PostgreSQL with a connection pool removes the limit |
| SQLite                                                                       | Starts with one command                                                                         | One writing process at a time, production needs PostgreSQL                                                                                             |
| Monolith                                                                     | One transaction for an operation and its cost                                                   | Domain boundaries depend on discipline                                                                                                                 |

## Performance

FIFO goes through batches and sales once, side by side, so its time grows with their number and not with the product of the two. For 5,000 batches and 50,000 sales already in date order, it takes about 6 ms.

Processor time per request on a test database with 100,000 sales and 20,000 purchases:

| Request                   | Before   | After  | What helped                                            |
| ------------------------- | -------- | ------ | ------------------------------------------------------ |
| Report for all time       | 1,608 ms | 531 ms | Totals by day and stock are calculated in the database |
| Report for a month        | 573 ms   | 77 ms  | The same, and the date filter uses an index            |
| Sales list                | 1,977 ms | 103 ms | Pages of 50 rows                                       |
| Purchases list            | 251 ms   | 1 ms   | Pages of 50 rows                                       |
| New sale today            | 366 ms   | 3 ms   | FIFO recalculated only from the date of the sale       |
| New sale dated a year ago | 342 ms   | 47 ms  | The same, and allocations are inserted in chunks       |

The next step for a larger volume is daily totals in a separate table.

## Structure references

- The server follows the official [fastify/demo](https://github.com/fastify/demo) example.
- The web app follows [Feature-Sliced Design](https://fsd.how) 2.1. The Steiger linter checks layer boundaries.
