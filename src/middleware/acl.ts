import type { preHandlerHookHandler } from 'fastify'
import { ALL_ROLES, type CondominiumMembership, type Role } from '../auth/roles.ts'

export type AclRoute = {
  url: string
  type: 'public' | 'private'
  roles: readonly Role[]
}

export const ACL = {
  root: { url: '/', type: 'public', roles: [] },
  auth: {
    register: { url: '/auth/register', type: 'public', roles: [] },
    verify: { url: '/auth/verify', type: 'public', roles: [] },
    resendVerification: { url: '/auth/resend-verification', type: 'public', roles: [] },
    login: { url: '/auth/login', type: 'public', roles: [] },
  },
  llm: {
    chat: {
      url: '/portal/llm/chat',
      type: 'private',
      roles: ALL_ROLES,
    },
  },
  condominium: {
    list: { url: '/portal/condominium', type: 'private', roles: ALL_ROLES },
    findById: { url: '/portal/condominium/:condominiumId', type: 'private', roles: ALL_ROLES },
    create: { url: '/portal/condominium', type: 'private', roles: ALL_ROLES },
    update: { url: '/portal/condominium/:condominiumId', type: 'private', roles: ALL_ROLES },
    remove: { url: '/portal/condominium/:condominiumId', type: 'private', roles: ALL_ROLES },
    listUsers: { url: '/portal/condominium/:condominiumId/users', type: 'private', roles: ALL_ROLES },
    addUser: { url: '/portal/condominium/:condominiumId/users', type: 'private', roles: ["sindico"] },
    removeUser: { url: '/portal/condominium/:condominiumId/users/:userId/:role', type: 'private', roles: ["sindico"] },
    listAmenities: { url: '/portal/condominium/:condominiumId/amenities', type: 'private', roles: ALL_ROLES },
    findAmenity: { url: '/portal/condominium/:condominiumId/amenities/:amenityId', type: 'private', roles: ALL_ROLES },
    createAmenity: { url: '/portal/condominium/:condominiumId/amenities', type: 'private', roles: ['sindico'] },
    updateAmenity: { url: '/portal/condominium/:condominiumId/amenities/:amenityId', type: 'private', roles: ['sindico'] },
    removeAmenity: { url: '/portal/condominium/:condominiumId/amenities/:amenityId', type: 'private', roles: ['sindico'] },
    listSchedules: { url: '/portal/condominium/:condominiumId/schedules', type: 'private', roles: ALL_ROLES },
    createSchedule: { url: '/portal/condominium/:condominiumId/schedules', type: 'private', roles: ['morador', 'sindico'] },
    updateSchedule: { url: '/portal/condominium/:condominiumId/schedules/:scheduleId', type: 'private', roles: ALL_ROLES },
    deleteSchedule: { url: '/portal/condominium/:condominiumId/schedules/:scheduleId', type: 'private', roles: ['admin'] },
  },
  announcements: {
    list: { url: '/portal/announcements', type: 'private', roles: ALL_ROLES },
    create: { url: '/portal/announcements', type: 'private', roles: ['sindico', 'funcionario'] },
    deactivate: { url: '/portal/announcements/:announcementId/deactivate', type: 'private', roles: ['sindico', 'funcionario'] },
  },
} as const

export const acl = (route: AclRoute): preHandlerHookHandler => async (request, reply) => {
  if (route.type === 'public') {
    return
  }

  const params = request.params as { condominiumId?: string } | undefined
  const body = request.body as {
    condominiumId?: number
    condominiumIds?: number[]
    userId?: number
  } | undefined
  const query = request.query as { condominiumId?: string | number } | undefined
  const rawCondominiumId = params?.condominiumId ?? body?.condominiumId ?? query?.condominiumId
  const condominiumId = rawCondominiumId === undefined ? undefined : Number(rawCondominiumId)

  if (condominiumId !== undefined && (!Number.isInteger(condominiumId) || condominiumId < 1)) {
    return reply.code(400).send({ message: 'Id do condominio invalido' })
  }

  const providedCondominiumIds = new Set<number>()
  if (condominiumId !== undefined) {
    providedCondominiumIds.add(condominiumId)
  }
  for (const item of body?.condominiumIds ?? []) {
    const parsed = Number(item)
    if (!Number.isInteger(parsed) || parsed < 1) {
      return reply.code(400).send({ message: 'Id do condominio invalido' })
    }
    providedCondominiumIds.add(parsed)
  }

  const authenticatedRequest = request as typeof request & {
    user?: {
      userId?: number
      condominiums: CondominiumMembership[]
    }
  }

  if (route.url === ACL.llm.chat.url) {
    const requestedUserId = body?.userId
    if (requestedUserId !== undefined && authenticatedRequest.user?.userId !== requestedUserId) {
      return reply.code(403).send({ message: 'Usuario sem permissao' })
    }
  }

  if (providedCondominiumIds.size > 0) {
    const hasPermission = [...providedCondominiumIds].every((id) =>
      authenticatedRequest.user?.condominiums.some((membership: CondominiumMembership) => (
        membership.condominiumId === id && route.roles.includes(membership.role)
      )),
    )

    if (!hasPermission) {
      return reply.code(403).send({ message: 'Usuario sem permissao' })
    }
    return
  }

  const hasPermission = authenticatedRequest.user?.condominiums.some((membership: CondominiumMembership) =>
    route.roles.includes(membership.role),
  )

  if (!hasPermission) {
    return reply.code(403).send({ message: 'Usuario sem permissao' })
  }
}
