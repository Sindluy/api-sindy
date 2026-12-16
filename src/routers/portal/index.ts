import { type FastifyInstance } from 'fastify'
import announcements from './announcements.ts'
import condominium from './condominium.ts'
import llm from './llm.ts'
import schedule from './schedule.ts'

const Routers = (server: FastifyInstance) => {
  server.register(llm, { prefix: '/llm' })
  server.register(condominium, { prefix: '/condominium' })
  server.register(schedule, { prefix: '/condominium' })
  server.register(announcements, { prefix: '/announcements' })
}

export default Routers
