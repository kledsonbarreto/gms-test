const { fork } = require('child_process')
const fs = require('fs')
const net = require('net')
const path = require('path')

// Pasta onde ficam os projetos golden-movie-studio e server-gms (ao lado do gms-test).
// Se estiverem em outro lugar, defina a variável de ambiente GMS_DIR.
const RAIZ = process.env.GMS_DIR || path.resolve(__dirname, '../../..')
const TEMPO_LIMITE = 30000

const SERVIDORES = [
  { nome: 'Site', pasta: 'golden-movie-studio', arquivo: 'server-simple.js', host: '127.0.0.1', porta: 8080 },
  { nome: 'API', pasta: 'server-gms', arquivo: 'server.js', host: 'localhost', porta: 3000 },
]

function portaAberta({ host, porta }) {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port: porta })
    const fim = (aberta) => {
      socket.destroy()
      resolve(aberta)
    }
    socket.setTimeout(2000, () => fim(false))
    socket.once('connect', () => fim(true))
    socket.once('error', () => fim(false))
  })
}

async function iniciar(servidor) {
  const { nome, pasta, arquivo, host, porta } = servidor

  // Já foi iniciado manualmente (npm start): usa o que está no ar
  if (await portaAberta(servidor)) return

  const cwd = path.join(RAIZ, pasta)
  if (!fs.existsSync(path.join(cwd, arquivo))) {
    throw new Error(`${nome}: não encontrei ${path.join(cwd, arquivo)}. Clone o projeto ${pasta} ao lado do gms-test ou defina GMS_DIR.`)
  }
  if (!fs.existsSync(path.join(cwd, 'node_modules'))) {
    throw new Error(`${nome}: dependências não instaladas. Rode "npm install" em ${cwd}.`)
  }

  let saida = ''
  let encerrou = false
  const processo = fork(arquivo, [], {
    cwd,
    env: { ...process.env, PORT: String(porta), HOST: host },
    // Encerra o servidor junto com o Cypress
    execArgv: ['--require', path.join(__dirname, 'encerrar-com-cypress.js')],
    silent: true,
  })
  const guardar = (dados) => { saida = (saida + dados).slice(-4000) }
  processo.stdout.on('data', guardar)
  processo.stderr.on('data', guardar)
  processo.once('error', (erro) => { guardar(erro.message); encerrou = true })
  processo.once('exit', () => { encerrou = true })

  const limite = Date.now() + TEMPO_LIMITE
  while (!(await portaAberta(servidor))) {
    if (encerrou || Date.now() > limite) {
      processo.kill()
      throw new Error(`${nome} não iniciou em http://${host}:${porta}.\n${saida}`)
    }
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  console.log(`${nome} iniciado em http://${host}:${porta}`)
}

module.exports = () => Promise.all(SERVIDORES.map(iniciar))
