
import { type FastifyInstance } from 'fastify'
import accounts from './accounts.ts'
import login from './login.ts'

const Routers = (server: FastifyInstance) => {
  server.register(accounts)
  server.register(login)
}

export default Routers