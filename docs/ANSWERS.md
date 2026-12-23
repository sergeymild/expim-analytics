# Part three. Development and operation

This is a plan for turning the prototype into a working tool. `README.md` lists what already works.

## 1. Integrations

**Automatic import.** A scheduled background process gets orders, sales, returns and financial reports from each marketplace. For every pair of marketplace and data type, the system remembers how far the data has been loaded. The raw response is saved before it is processed. After a rate limit or a failure, the request is repeated with a growing delay.

**Repeated operations.** Each operation has a unique key: marketplace, operation type and external identifier. Data is written with an upsert, so loading it again never doubles anything. If the content has not changed, nothing is recalculated.

**Changes in a past period.** Every run rereads the last few weeks, and a monthly run covers a longer period. When an operation changes, both versions are kept (this needs a new table, see the planned tables in `ARCHITECTURE.md`), and FIFO for the product is recalculated from the date of the change, as the prototype already does for new operations. Figures for a closed month never change silently: the system creates an adjustment, and the owner sees what changed and why.

**Completeness.** Three checks:

- daily counts and amounts are compared with the marketplace's financial report;
- days without data and unmatched products are visible;
- the interface shows the time of the last successful import, and a delay triggers a notification.

## 2. The report takes 40 seconds

I measure first and change things second:

1. Find where the time goes: the database, the server, the network or rendering. Tracing one request is enough.
2. If it is the database, read `EXPLAIN ANALYZE` and look for full table scans, wrong row estimates and rows multiplied by joining sales with expenses.
3. Count the queries. A separate query for every row is a common cause.
4. Check whether the report is waiting for a lock held by the data import.

Solutions, from cheapest to most expensive:

1. Indexes for the date, product and marketplace filters, and aggregation before joins.
2. FIFO calculated on write, not when the report opens. The prototype already does this.
3. Daily totals by product and marketplace in a separate table, updated only for affected days.
4. Details loaded in pages and only on request.
5. A cache that is cleared when the data changes.
6. A read replica for reports if reads slow down writes.

After the fix, I add a test on a realistic amount of data and a response time alert.

## 3. Stability

**Testing changes.** Unit tests cover the calculations. The API is tested together with the database on a reference data set with totals calculated in advance. Every error found in the figures becomes a new test.

**CI/CD.** Type checks, linting and layer boundaries, tests, a build, migrations on a copy of the schema and a dependency vulnerability check. Then a staging environment and a short check of the main scenarios.

**Updates and recovery.** The new version starts next to the old one and receives traffic only after a readiness check. A rollback means returning to the previous image. Migrations stay compatible with the previous version: add the new structure, move the code to it, and remove the old one in a separate release. Database backups run continuously, and restoring from them is tested regularly.

**Preventing wrong figures.** Before a release, the old and new versions calculate the report on the same copy of the data, and every difference must be explained. In production, these equalities are checked all the time:

- purchased = sold + in stock, in units and in money;
- total by product = total by marketplace = grand total;
- quantity in allocations = quantity in the sale.

If one fails, the report is marked as unverified and the person responsible is notified.

## 4. Working with AI

**Tools.** Claude Code. One session ran the whole task and gave parts of it to separate agents: one wrote the server, another the interface, and a third reviewed the finished code. The interface was checked in a browser through the Claude in Chrome extension.

**Time.** The assignment took about 90 minutes of my time instead of the planned 60.

**How the work was organized.**

1. Before any code, the reference figures for the assignment data were calculated, and the calculation rules and API format were written down.
2. The server and the interface were built in parallel from that description.
3. The reviewing agent did not write code and looked for errors independently of the authors.
4. Findings went back to the authors, and the checks were run again after the fixes.
5. Mutation testing checked the quality of the server tests: errors are put into the code on purpose, and the tests have to notice them.

**My decisions.**

- The stack: TypeScript, React, Fastify, TypeORM and SQLite.
- TypeORM instead of the handwritten SQL that the AI wrote at first for tables, migrations and queries. Only the report stays in SQL.
- Feature-Sliced Design in the web app and the structure of the official Fastify example on the server.
- The commission of a new sale is prefilled at 10%, and other expenses are entered by hand.
- Returns have a place in the database but are not part of the prototype, which the limitations say directly.
- Automated tests cover the calculations, the API, paging, form validation, reading typed amounts and chart grouping. The interface is checked in a browser.

**AI errors found and fixed.**

- A purchase with a future date was included in today's stock. Future dates are now rejected.
- Resetting the database while the server was running deleted the open file, and new records were lost.
- The first tests passed even if the report lost the last day of the period. Tests for the period boundaries were added.
- The same product name in a different letter case created a second product and split the stock.
- The cost and expenses of a sale were calculated in two places. The calculation now lives in one database view.
- If the form was closed while saving, the error message was lost.
- FIFO searched the batches from the beginning for every sale. It now goes through them once: 2.7 s became 6 ms for 50,000 sales.
- The report loaded every sale into memory. Totals are now calculated in the database, and lists are loaded in pages.
- In the English interface, `0,500` was read as 500 ₽. Such input is now rejected.

## 5. What the assignment does not cover

**Returns.** It has to be decided whether the product goes back to stock, at what cost, and in which period the profit goes down. Without this, profit is overstated.

**Date of sale and date of payment.** The order, delivery, buyout and marketplace payout happen on different days. Profit for a week and cash received in a week are different figures, and the owner needs both.

**Full cost.** Besides the purchase price, there is delivery to the warehouse, packaging, defects and customs duties. If they are not allocated to batches, the margin looks better than it is.

**Advertising and storage.** Marketplaces often charge these for a product or for the whole account, not for one sale. Allocation rules are needed.

**Where the stock is.** 100 units may be in the company's own warehouse, on the way, or in Ozon and Wildberries warehouses. These are different situations when deciding what to buy.

### Suggested improvements

1. **Stock-out forecast.** Based on the sales rate and delivery time, the system suggests what to order and when. This means fewer days without stock and less money tied up in excess stock.
2. **Morning summary of changes.** Instead of going through every table, the owner sees three to five changes: the margin fell, logistics costs grew, a product started losing money. Each one leads to the operations behind it.
3. **Price calculator.** It shows the lowest price at which a product still makes a profit after commission, logistics and advertising. This helps avoid losses during promotions.
4. **Month closing and a change log.** It is clear who changed an operation and when, and last month's report does not change unnoticed.
