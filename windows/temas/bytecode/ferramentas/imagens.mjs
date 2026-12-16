// Tira as imagens estáticas a partir das páginas que o gerar.mjs escreve:
//   windows/papel-de-parede.png    reserva do Windows (quando o Seelen não está rodando)
//   windows/tela-de-bloqueio.png   imagem da tela de bloqueio
//   windows/terminal-anoitecer.png fundo do Windows Terminal
//   assets/demo.png                imagem do README (na raiz do repositório)
//
//   npm install --no-save playwright-core && npx playwright install chromium
//   node windows/temas/bytecode/ferramentas/imagens.mjs
//
// Para usar um Chrome que você já tem: CHROME=/caminho/do/chrome node .../imagens.mjs
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const { chromium } = await import('playwright-core').catch(() => import('playwright'))
const AQUI = dirname(fileURLToPath(import.meta.url))
const TEMA = join(AQUI, '..')
const RAIZ = join(TEMA, '..', '..', '..')

const navegador = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ['--allow-file-access-from-files'],
})

async function foto(pagina, saida, largura, altura, esperaMs = 400) {
  const p = await navegador.newPage({ viewport: { width: largura, height: altura } })
  await p.goto(pathToFileURL(pagina).href, { waitUntil: 'load' })
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(esperaMs)
  await p.screenshot({ path: saida })
  await p.close()
  console.log(saida)
}

await foto(join(TEMA, 'windows', 'papel-de-parede.html'), join(TEMA, 'windows', 'papel-de-parede.png'), 2560, 1440)
await foto(join(TEMA, 'windows', 'tela-de-bloqueio.html'), join(TEMA, 'windows', 'tela-de-bloqueio.png'), 2560, 1440)
await foto(join(TEMA, 'windows', 'terminal-anoitecer.html'), join(TEMA, 'windows', 'terminal-anoitecer.png'), 2560, 1440)
// a demo anima de verdade: espera o primeiro comando terminar de ser digitado
await foto(join(RAIZ, 'demo', 'index.html'), join(RAIZ, 'assets', 'demo.png'), 1600, 760, 2600)
await navegador.close()
