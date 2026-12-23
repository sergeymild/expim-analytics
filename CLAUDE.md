# EXPIM analytics

Management analytics prototype for a company selling on Ozon and Wildberries. Read `ARCHITECTURE.md` before changing the data model or module boundaries.

## Commands

- `npm install && npm start`: build the web app and serve everything from Fastify
- `npm run dev`: server and Vite with reload
- `npm run db:reset`: recreate the database with the assignment data
- `npm run migration:generate -w server -- src/migrations/<name>`: create a migration after changing an entity
- `npm test`: Vitest
- `npm run check`: types, FSD lint, tests, build

## Layout

- `server/`: Fastify, structured like the official `fastify/demo`
  - `src/plugins/external`: third-party plugins, loaded first
  - `src/plugins/app/<domain>`: repositories and services exposed as decorators through `fastify-plugin`
  - `src/routes/api/<domain>/index.ts`: thin handlers, the folder name is the URL prefix
  - `src/schemas`: TypeBox schemas for requests and responses
  - `src/domain`: pure calculations without database or HTTP
  - `src/entities`, `src/migrations`: TypeORM entities, including the `sale_metrics` view, and migrations generated from them
  - `src/db`: data source, transaction queue, seed and `rebuild-allocations.ts`, the only place that writes `fifo_allocations`
  - `src/hooks`, `src/errors`: period and future date checks, error codes and validation messages
  - `sql/report.sql`: the main report query, the only handwritten SQL query
- `web/`: React, Feature-Sliced Design 2.1: `app → pages → features → entities → shared`

## Invariants

- Money is an integer number of kopecks in the database, the API and all calculations. Convert to roubles only on input and display.
- Dates are `YYYY-MM-DD` strings.
- FIFO is calculated over the history of a product and never depends on the report period. After a new operation it is rebuilt from the date of that operation, and the result must equal a full recalculation.
- Lists are paged: `limit`, `offset`, newest first. Totals come from the server, never from summing loaded rows.
- An operation and the rebuilt `fifo_allocations` are saved in one transaction. Not enough stock means a full rollback and 409.
- A purchase is available to sales on the same date or later.
- Operations dated in the future are rejected.
- Every database operation goes through `fastify.read` or `fastify.write`: SQLite has one connection, and parallel transactions would mix in it. `write` takes the write lock at the start, so another process on the same file waits instead of failing.
- Operation dates start from 2000-01-01.
- Product names are unique by `normalized_name`: case and repeated spaces do not matter.
- Profit is never stored. It is derived from sales, allocations and expenses.
- The assignment data must give revenue 6 900 ₽, cost 4 000 ₽, expenses 1 290 ₽, profit 1 610 ₽ and stock 2 800 ₽.

## Code rules

- Server messages, seed data and documents are in English.
- Interface texts live only in `web/src/shared/i18n`, in English and Russian. Add every key to both languages.
- Server errors have a stable `code` and `params`. The web app translates them by code.
- No semicolons, single quotes, Prettier config in the root.
- No prose comments. Names and structure explain the code.
- Import a slice only through its `index.ts`, and only from a lower layer.
- Add a layer or a slice only when something uses it.
- Do not change a test's expected numbers to make it pass. Find out which side is wrong.
- Interactive and key elements have `data-testid` in the form `screen.element`.
