import { createRequire } from 'module'
import process from 'process'

const require = createRequire(import.meta.url)

const jsonServer = require('json-server')
const cors = require('cors')

const server = jsonServer.create()
const router = jsonServer.router('db.json')
const middlewares = jsonServer.defaults()
const port = process.env.PORT || 3000

server.use(cors())
server.use(middlewares)
server.use(router)

server.listen(port, () => {
  console.log(`JSON Server rodando na porta ${port}`)
})