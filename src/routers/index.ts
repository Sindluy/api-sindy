import { type FastifyInstance } from "fastify";
import corsPlugin from "../plugins/cors.ts";
import jwtPlugin from "../plugins/jwt.ts";
import { ACL, acl } from "../middleware/acl.ts";
import auth from "./auth/index.ts";
import backoffice from "./backoffice/index.ts";
import portal from "./portal/index.ts";

const Routers = (server: FastifyInstance) => {
  server.register(corsPlugin)
  server.register(jwtPlugin)

  server.get("/", { preHandler: [acl(ACL.root)] }, async () => {
    return { message: "Servidor Fastify funcionando!!" };
  });
  server.register(auth, { prefix: "/auth" })
  server.register(backoffice, { prefix: "/backoffice" })
  server.register(portal, { prefix: "/portal" })

};

export default Routers;
