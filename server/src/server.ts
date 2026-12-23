import Fastify from 'fastify'
import fp from 'fastify-plugin'
import app, {serverOptions} from './app.ts'

const server = Fastify({logger: true, ...serverOptions})

server.register(fp(app))

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => server.close())
}

await server.ready()
await server.listen({port: server.config.PORT, host: server.config.HOST})
