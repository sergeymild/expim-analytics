import {createDataSource, databasePath} from './data-source.ts'

export const cliDataSource = createDataSource(databasePath())
