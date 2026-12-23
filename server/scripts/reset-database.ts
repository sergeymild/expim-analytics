import {databasePath} from '../src/db/data-source.ts'
import {resetDatabase} from '../src/db/reset-database.ts'

const file = databasePath()

await resetDatabase(file)
console.log('[reset-database]', file)
