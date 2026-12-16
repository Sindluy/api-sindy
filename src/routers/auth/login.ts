import { type FastifyInstance, type FastifyReply } from 'fastify'
import { z } from 'zod'
import Services from '../../services/index.ts'
import { AccountServiceError } from '../../services/account/index.ts'
import { ACL, acl } from '../../middleware/acl.ts'

const Service = new Services()

const sendError = (reply: FastifyReply, error: unknown) => {
  if (error instanceof AccountServiceError) {
    return reply.code(error.statusCode).send({ message: error.message })
  }
  console.error(error)
  return reply.code(500).send({ message: 'Erro interno do servidor' })
}

const Routers = (server: FastifyInstance) => {
  server.post('/login', { preHandler: [acl(ACL.auth.login)] }, async (request, reply) => {
    const parsed = z.object({ email: z.string().trim().email(), password: z.string().min(1) }).safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ message: 'Email ou password invalidos' })
    }

    try {
      return reply.send(await Service.Account.login(parsed.data.email, parsed.data.password))
    } catch (error) {
      return sendError(reply, error)
    }
  })
}

export default Routers
