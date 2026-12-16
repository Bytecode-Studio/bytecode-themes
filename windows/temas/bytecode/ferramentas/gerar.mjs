// Gera os arquivos do tema Bytecode que saem de código: o papel de parede animado para o Seelen UI, as páginas
// usadas pra tirar as imagens estáticas (papel de parede de reserva do Windows e fundo do Windows Terminal) e
// os cursores de pixel.
//
//   node windows/temas/bytecode/ferramentas/gerar.mjs
//
// Duas cenas:
// - desktop ("terminal noturno"): tela preta, uma cidade de pixel bem escura no pé e, no centro, um terminal
//   que digita e apaga uma cheat sheet de Linux, comando por comando, com o comentário explicando cada um.
//   Quase monocromática: só o prompt e o cursor em ciano. Tudo em CSS (o Seelen não roda JavaScript ali).
// - terminais ("anoitecer"): a mesma cena do fundo do tema do Claude Code (claude-code/ neste repositório):
//   estrelas, horizonte em dither violeta e ciano e a cidade com janelas acesas e faíscas.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const AQUI = dirname(fileURLToPath(import.meta.url))
const TEMA = join(AQUI, '..')

// ---------------------------------------------------------------- cores da Bytecode Studio
const VOID = '#07070b'
const CARVAO = '#0e0e15'
const NEVOA = '#9a98a8'
const OSSO = '#f4f1ea'
const FAISCA = '#05f5ff'
const VIOLETA = '#8b5cff'
const AMBAR = '#ffb22e'
const FUNDO = '#030305' // mais preto que o Void, pros prédios aparecerem só de leve
const PREDIO = '#0a0a0f'

// ---------------------------------------------------------------- cheat sheet que o terminal digita
// [comando, o que ele faz]. Só ASCII: a largura de cada linha é contada em "ch" (um caractere da fonte mono).
const COMANDOS = [
  // arquivos e pastas
  ['ls -lah', 'list every file, with sizes in human units'],
  ['cd -', 'jump back to the previous directory'],
  ['pwd', 'print the current working directory'],
  ['tree -L 2', 'show the folder tree, two levels deep'],
  ['mkdir -p src/{lib,test}', 'create nested folders in one go'],
  ['cp -r src/ backup/', 'copy a directory and everything inside'],
  ['mv old.txt new.txt', 'rename or move a file'],
  ['rm -rf build/', 'delete a folder and its contents, no questions'],
  ['ln -s /opt/app/bin/app ~/bin/app', 'create a symbolic link'],
  ['touch notes.md', 'create an empty file or update its timestamp'],
  ['stat file.txt', 'size, permissions and timestamps of a file'],
  ['file image.png', 'detect what kind of file this really is'],
  // ler arquivos
  ['cat -n app.log', 'print a file with line numbers'],
  ['less +F app.log', 'page through a file, following new lines'],
  ['head -n 20 data.csv', 'show the first 20 lines'],
  ['tail -f /var/log/syslog', 'follow a log as it grows'],
  ['wc -l *.py', 'count the lines of every python file'],
  ['diff -u old.conf new.conf', 'compare two files, line by line'],
  // procurar
  ['grep -rn "TODO" src/', 'search text recursively, with line numbers'],
  ['grep -v "^#" config.ini', 'show only the lines that are not comments'],
  ['grep -ic error app.log', 'count matching lines, ignoring case'],
  ['find . -name "*.log" -mtime +7', 'find log files older than 7 days'],
  ['find . -type f -size +100M', 'find files bigger than 100 MB'],
  ['find . -name "*.tmp" -delete', 'find temp files and delete them'],
  ['locate nginx.conf', 'find a file by name, using the index'],
  ['which python3', 'show which binary runs for a command'],
  ['type ll', 'is it an alias, a function or a binary?'],
  // texto
  ['sort -u names.txt', 'sort lines and drop duplicates'],
  ['sort | uniq -c | sort -rn', 'count repeated lines, most common first'],
  ['cut -d, -f1,3 data.csv', 'pick columns 1 and 3 of a csv'],
  ["awk '{print $1}' access.log", 'print the first field of every line'],
  ["awk -F: '{print $1}' /etc/passwd", 'list every user on the system'],
  ["sed -i 's/foo/bar/g' file.txt", 'replace text inside a file'],
  ["tr 'a-z' 'A-Z' < in.txt", 'convert text to uppercase'],
  ['xargs -n1 curl -O < urls.txt', 'download every url in a list'],
  ["jq '.items[].name' data.json", 'pull fields out of json'],
  ['column -t -s, data.csv', 'pretty print a csv as a table'],
  ['make 2>&1 | tee build.log', 'watch the output and save it too'],
  // permissões
  ['chmod +x deploy.sh', 'make a script executable'],
  ['chmod 644 index.html', 'owner can write, everyone can read'],
  ['chown -R www-data: /var/www', 'give a folder to another user'],
  ['sudo !!', 'run the last command again, as root'],
  ['umask 022', 'default permissions for new files'],
  // processos
  ['ps aux | grep node', 'find running processes by name'],
  ['htop', 'interactive view of cpu and memory per process'],
  ['kill -9 1234', 'force a process to stop, by its pid'],
  ['pkill -f "python server.py"', 'kill every process matching a pattern'],
  ['jobs', 'list the background jobs of this shell'],
  ['fg %1', 'bring background job 1 back to the front'],
  ['nohup ./run.sh &', 'keep it running after you log out'],
  ['lsof -i :3000', 'who is using port 3000?'],
  ['watch -n 2 df -h', 'run a command again every 2 seconds'],
  ['time make', 'measure how long a command takes'],
  // sistema
  ['uname -a', 'kernel version and architecture'],
  ['uptime', 'time since boot and the system load'],
  ['free -h', 'memory usage, in human units'],
  ['df -h', 'free space on every disk'],
  ['du -sh * | sort -h', 'size of everything here, biggest last'],
  ['ncdu /', 'find out what is eating your disk'],
  ['lscpu', 'cpu model, cores and threads'],
  ['lsblk', 'list disks and partitions'],
  ['cat /etc/os-release', 'which distro and version is this'],
  ['whoami', 'which user am I'],
  ['id', 'your user id and your groups'],
  ['history | grep ssh', 'search your command history'],
  // rede
  ['ip a', 'network interfaces and ip addresses'],
  ['ping -c 4 example.com', 'check if a host answers'],
  ['curl -I https://example.com', 'fetch only the response headers'],
  ['wget -c https://example.com/big.iso', 'download, resuming if it was cut'],
  ['ss -tulpn', 'listening ports and their processes'],
  ['dig +short example.com', 'look up the ip of a domain'],
  ['traceroute example.com', 'every hop between you and a host'],
  ['nc -zv host 22', 'test if a port is open'],
  ['ssh -L 8080:localhost:80 user@host', 'bring a remote port to your machine'],
  ['scp file.txt user@host:~/', 'copy a file to another machine'],
  ['rsync -avz src/ user@host:/srv/app/', 'sync folders, sending only what changed'],
  ['ssh-keygen -t ed25519', 'generate a new ssh key pair'],
  ['ssh-copy-id user@host', 'install your key on a server'],
  // compactar
  ['tar -czf backup.tar.gz project/', 'compress a folder into a .tar.gz'],
  ['tar -xzf backup.tar.gz', 'extract a .tar.gz archive'],
  ['tar -tzf backup.tar.gz', 'list what is inside, without extracting'],
  ['zip -r site.zip public/', 'create a zip archive'],
  ['unzip -l site.zip', 'list the files inside a zip'],
  ['gzip -9 dump.sql', 'compress a file as much as possible'],
  // pacotes e serviços
  ['sudo apt update && sudo apt upgrade', 'refresh and upgrade every package'],
  ['apt search ripgrep', 'search for a package'],
  ['sudo apt install -y htop', 'install a package without asking'],
  ['systemctl status nginx', 'is the service running?'],
  ['sudo systemctl restart nginx', 'restart a service'],
  ['journalctl -u nginx -f', 'follow the logs of a service'],
  ['crontab -e', 'edit your scheduled jobs'],
  // usuários
  ['sudo useradd -m dev', 'create a user with a home folder'],
  ['passwd', 'change your password'],
  ['su - dev', 'switch to another user'],
  // discos
  ['sudo fdisk -l', 'list the partitions of every disk'],
  ['mount | column -t', 'show mounted filesystems'],
  ['sudo dd if=os.iso of=/dev/sdb bs=4M', 'write an image to a usb drive'],
  // atalhos do shell
  ["alias ll='ls -lah'", 'a short name for a long command'],
  ['export PATH="$HOME/bin:$PATH"', 'add a folder to your path'],
  ['echo $?', 'exit code of the last command'],
  ['make && ./app', 'run the app only if the build worked'],
  ['./run.sh > out.log 2>&1', 'save output and errors to a file'],
  ['cd !$', 'reuse the last argument of the previous command'],
  ['man tar', 'read the manual of any command'],
  ['tldr tar', 'short, practical examples of a command'],
]
const POR_COMANDO = 7 // segundos de cada comando na tela, do primeiro caractere até sumir
const POR_LETRA = 0.035 // segundos digitando cada caractere
const APAGA_LETRA = 0.008 // segundos apagando cada caractere
const RESPIRO = 0.35 // segundos de linha vazia antes do próximo

const escapar = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const pct = n => `${(Math.round(n * 1000) / 1000).toString()}%`

function terminal() {
  const css = []
  const html = []
  const linhas = COMANDOS.map(([cmd, nota]) => `${cmd}  # ${nota}`)
  const total = COMANDOS.length * POR_COMANDO
  linhas.forEach((linha, i) => {
    const n = linha.length
    const t = i * POR_COMANDO
    const leitura = POR_COMANDO - n * POR_LETRA - n * APAGA_LETRA - RESPIRO
    if (leitura < 2.5) throw new Error(`linha longa demais pra ${POR_COMANDO}s: ${linha}`)
    const inicio = (t / total) * 100
    const digitado = ((t + n * POR_LETRA) / total) * 100
    const lido = ((t + n * POR_LETRA + leitura) / total) * 100
    const apagado = ((t + n * POR_LETRA + leitura + n * APAGA_LETRA) / total) * 100
    const fim = ((t + POR_COMANDO) / total) * 100

    const [cmd, nota] = COMANDOS[i]
    const texto = `${escapar(cmd)}<span class="bt-cm">  # ${escapar(nota)}</span>`
    // a linha tem a largura do comando inteiro e fica centralizada: o texto nasce na esquerda e para no lugar
    html.push(`<div class="bt-l bt-l${i}"><span class="bt-p">$</span><span class="bt-t bt-t${i}">${texto}</span><span class="bt-c"></span></div>`)
    css.push(`.bt-l${i}{width:${n + 3}ch;animation:bt-v${i} ${total}s steps(1,end) infinite}`)
    css.push(`@keyframes bt-v${i}{0%{opacity:${i === 0 ? 1 : 0}}${i === 0 ? '' : `${pct(inicio)}{opacity:1}`}${pct(fim)}{opacity:0}100%{opacity:0}}`)
    css.push(`.bt-t${i}{animation:bt-w${i} ${total}s infinite}`)
    css.push(`@keyframes bt-w${i}{` +
      `0%{width:0;animation-timing-function:steps(1,end)}` +
      `${pct(inicio)}{width:0;animation-timing-function:steps(${n},end)}` +
      `${pct(digitado)}{width:${n}ch;animation-timing-function:steps(1,end)}` +
      `${pct(lido)}{width:${n}ch;animation-timing-function:steps(${n},end)}` +
      `${pct(apagado)}{width:0}` +
      `100%{width:0}}`)
  })
  css.unshift(
    `.bt{position:absolute;left:0;right:0;top:46%;height:0;font-family:"Departure Mono","JetBrains Mono",Consolas,monospace;font-size:clamp(11px,.7vw,14px);line-height:1.4;color:${OSSO};opacity:.85;text-shadow:0 0 10px rgb(244 241 234/.14)}`,
    '.bt-l{position:absolute;left:0;right:0;margin:0 auto;top:-.7em;white-space:pre;opacity:0}',
    `.bt-p{color:${FAISCA};opacity:.75;display:inline-block;width:2ch;text-shadow:0 0 10px rgb(5 245 255/.45)}`,
    '.bt-t{display:inline-block;vertical-align:top;overflow:hidden;width:0}',
    `.bt-cm{color:${NEVOA};opacity:.55}`,
    `.bt-c{display:inline-block;vertical-align:top;width:.6em;height:1.15em;margin-top:.12em;background:${FAISCA};box-shadow:0 0 8px rgb(5 245 255/.5);animation:bt-pisca 1.06s steps(1,end) infinite}`,
    '@keyframes bt-pisca{0%{opacity:.85}50%{opacity:0}}',
  )
  return { html: `<div class="bt">${html.join('')}</div>`, css: css.join('\n') }
}

// ---------------------------------------------------------------- cidade de pixel, bem escura
function cidade() {
  let seed = 20260101
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
  const W = 1600
  const H = 900
  const P = 8
  const css = []

  let path = `M0 ${H}`
  const janelas = []
  let x = 0
  let wi = 0
  while (x < W) {
    const w = (4 + Math.floor(rand() * 9)) * P
    const h = (5 + Math.floor(rand() * 12)) * P
    const top = H - h
    const degrau = rand() < 0.4
    const antena = rand() < 0.22
    path += `V${top}`
    if (degrau && w >= 64) path += `H${x + P}V${top - P}H${x + w - P}V${top}`
    if (antena) {
      const ax = x + Math.floor(w / 2 / P) * P
      path += `H${ax}V${top - 4 * P}H${ax + 4}V${top}`
    }
    path += `H${x + w}`

    // pouquíssimas janelas: quase todas cinza e quase apagadas; uma ou outra âmbar, bem fraca
    for (let wy = top + P + 4; wy < H - P; wy += 2 * P) {
      for (let wx = x + P; wx < x + w - P; wx += 2 * P) {
        const r = rand()
        if (r < 0.035) {
          const dur = 10 + Math.floor(rand() * 20)
          const delay = -Math.floor(rand() * dur)
          const cor = rand() < 0.18 ? AMBAR : NEVOA
          css.push(`.cj${wi}{animation:cj ${dur}s steps(1,end) infinite ${delay}s}`)
          janelas.push(`<rect class="cj${wi}" x="${wx}" y="${wy}" width="6" height="6" fill="${cor}" opacity=".22"/>`)
          wi += 1
        } else if (r < 0.09) {
          janelas.push(`<rect x="${wx}" y="${wy}" width="6" height="6" fill="${NEVOA}" opacity=".05"/>`)
        }
      }
    }
    x += w
  }
  path += `V${H}Z`
  css.push('@keyframes cj{0%{opacity:.04}40%{opacity:.22}85%{opacity:.04}}')

  const svg = [
    `<svg class="bc-cidade" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges">`,
    `<path d="${path}" fill="${PREDIO}"/>`,
    janelas.join(''),
    '</svg>',
  ].join('')
  return { svg, css: css.join('\n') }
}

// ---------------------------------------------------------------- cena dos terminais: "anoitecer", sem a marca
function anoitecer() {
  let seed = 20260101
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
  const W = 1600
  const H = 900
  const P = 8 // um pixel da marca
  const css = []

  // estrelas, só no alto e bem discretas
  const stars = []
  for (let i = 0; i < 40; i += 1) {
    const x = Math.floor(rand() * (W / P)) * P
    const y = Math.floor(rand() * (380 / P)) * P
    const size = rand() < 0.2 ? 6 : 3
    const tone = rand() < 0.3 ? OSSO : NEVOA
    stars.push(`<rect class="s${(i % 3) + 1}" x="${x}" y="${y}" width="${size}" height="${size}" fill="${tone}" opacity="0.3"/>`)
  }
  css.push(
    '.s1{animation:tw 8s ease-in-out infinite}',
    '.s2{animation:tw 11s ease-in-out infinite 3s}',
    '.s3{animation:tw 14s ease-in-out infinite 6s}',
    '@keyframes tw{0%,100%{opacity:.12}50%{opacity:.5}}',
  )

  // dither: um padrão por nível (1 a 16 de 16 pixels acesos numa célula 4 x 4)
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
  const LEVELS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16]
  const patterns = LEVELS.map(level => {
    const cells = []
    BAYER.forEach((v, k) => {
      if (v < level) cells.push(`<rect x="${(k % 4) * P}" y="${Math.floor(k / 4) * P}" width="${P}" height="${P}"/>`)
    })
    return `<pattern id="bc-d${level}" width="${4 * P}" height="${4 * P}" patternUnits="userSpaceOnUse"><g fill="#fff">${cells.join('')}</g></pattern>`
  })

  const TOP = 500
  const BAND = (H - TOP) / LEVELS.length
  const bands = LEVELS.map((level, i) => {
    const y = TOP + Math.round(i * BAND / P) * P
    const y2 = TOP + Math.round((i + 1) * BAND / P) * P
    return `<rect x="0" y="${y}" width="${W}" height="${y2 - y}" fill="url(#bc-d${level})"/>`
  }).join('')
  css.push('.hz{animation:hz 10s ease-in-out infinite}', '@keyframes hz{0%,100%{opacity:.42}50%{opacity:.62}}')

  // cidade de pixel: telhados em degrau, uma antena aqui e ali
  let path = `M0 ${H}`
  const windows = []
  const lampColor = () => {
    const r = rand()
    return r < 0.6 ? OSSO : r < 0.85 ? AMBAR : FAISCA
  }
  let x = 0
  let wi = 0
  while (x < W) {
    const w = (4 + Math.floor(rand() * 9)) * P
    const h = (6 + Math.floor(rand() * 13)) * P
    const top = H - h
    const stepped = rand() < 0.4
    const antenna = rand() < 0.25
    path += `V${top}`
    if (stepped && w >= 64) path += `H${x + P}V${top - P}H${x + w - P}V${top}`
    if (antenna) {
      const ax = x + Math.floor(w / 2 / P) * P
      path += `H${ax}V${top - 4 * P}H${ax + 4}V${top}`
    }
    path += `H${x + w}`

    // janelas: cada uma com seu próprio ritmo, então acendem e apagam fora de compasso
    for (let wy = top + P + 4; wy < H - P; wy += 2 * P) {
      for (let wx = x + P; wx < x + w - P; wx += 2 * P) {
        const r = rand()
        if (r < 0.2) {
          const dur = 6 + Math.floor(rand() * 16)
          const delay = -Math.floor(rand() * dur)
          const kf = 1 + Math.floor(rand() * 3)
          const rest = rand() < 0.4 ? 0.75 : 0.06
          css.push(`.j${wi}{animation:k${kf} ${dur}s steps(1) infinite ${delay}s}`)
          windows.push(`<rect class="j${wi}" x="${wx}" y="${wy}" width="6" height="6" fill="${lampColor()}" opacity="${rest}"/>`)
          wi += 1
        } else if (r < 0.3) {
          windows.push(`<rect x="${wx}" y="${wy}" width="6" height="6" fill="${NEVOA}" opacity="0.1"/>`)
        }
      }
    }
    x += w
  }
  path += `V${H}Z`
  css.push(
    // três jeitos de uma janela viver: acende e fica, pisca curto, ou alguém liga e desliga a luz
    '@keyframes k1{0%{opacity:.06}35%{opacity:.75}80%{opacity:.06}}',
    '@keyframes k2{0%{opacity:.75}20%{opacity:.06}}',
    '@keyframes k3{0%{opacity:.06}55%{opacity:.8}62%{opacity:.06}66%{opacity:.8}90%{opacity:.06}}',
  )

  // faíscas que sobem aos saltos, de pixel em pixel, e se apagam
  const sparks = []
  for (let i = 0; i < 12; i += 1) {
    const sx = Math.floor((80 + rand() * (W - 160)) / P) * P
    const sy = H - (14 + Math.floor(rand() * 10)) * P
    const dur = 9 + Math.floor(rand() * 8)
    const delay = -Math.floor(rand() * dur)
    const rise = (28 + Math.floor(rand() * 16)) * P
    css.push(`.f${i}{animation:f${i} ${dur}s steps(${rise / P}) infinite ${delay}s}`)
    css.push(`@keyframes f${i}{0%{transform:translate(0px,0px);opacity:0}10%{opacity:.9}100%{transform:translate(0px,${-rise}px);opacity:0}}`)
    sparks.push(`<rect class="f${i}" x="${sx}" y="${sy}" width="4" height="4" fill="${FAISCA}" opacity="0.5"/>`)
  }

  // movimento reduzido: tudo parado na posição final
  css.push('@media (prefers-reduced-motion: reduce){*{animation:none!important}}')

  const svg = [
    `<svg class="bc-cena" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges">`,
    '<defs>',
    patterns.join(''),
    `<mask id="bc-dither" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">${bands}</mask>`,
    '<linearGradient id="bc-ceu" x1="0" y1="0" x2="0" y2="1">',
    `<stop offset="0" stop-color="${VOID}"/>`,
    `<stop offset="1" stop-color="${CARVAO}"/>`,
    '</linearGradient>',
    `<linearGradient id="bc-brilho" gradientUnits="userSpaceOnUse" x1="0" y1="${TOP}" x2="0" y2="${H}">`,
    `<stop offset="0" stop-color="${VIOLETA}" stop-opacity="0"/>`,
    `<stop offset="0.45" stop-color="${VIOLETA}"/>`,
    `<stop offset="1" stop-color="${FAISCA}"/>`,
    '</linearGradient>',
    '</defs>',
    `<rect width="${W}" height="${H}" fill="url(#bc-ceu)"/>`,
    stars.join(''),
    '<g mask="url(#bc-dither)">',
    `<rect class="hz" x="0" y="${TOP}" width="${W}" height="${H - TOP}" fill="url(#bc-brilho)" opacity="0.5"/>`,
    '</g>',
    sparks.join(''),
    `<path d="${path}" fill="${VOID}"/>`,
    windows.join(''),
    '</svg>',
  ].join('')

  return { svg, css: css.join('\n') }
}

function buildScene() {
  const c = cidade()
  const t = terminal()
  const css = [
    `.bc-cena{position:absolute;inset:0;overflow:hidden;background:${FUNDO}}`,
    '.bc-cidade{position:absolute;inset:0;width:100%;height:100%;display:block}',
    // linhas de varredura bem sutis, de monitor antigo
    '.bc-cena::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(to bottom,rgb(255 255 255/.012) 0 1px,transparent 1px 3px)}',
    c.css,
    t.css,
    // movimento reduzido: o primeiro comando fica escrito, parado
    '@media (prefers-reduced-motion: reduce){.bc-cena *{animation:none!important}.bt-l0{opacity:1!important}.bt-t0{width:auto!important}}',
  ].join('\n')
  return { html: `<div class="bc-cena">${c.svg}${t.html}</div>`, css }
}

// ---------------------------------------------------------------- cursores de pixel (.cur e .ani)
// Arte numa grade 16 x 16; cada pixel vira 2 x 2 num cursor de 32 x 32.
// 'o' osso, 'c' faísca, 'n' névoa; o contorno escuro é calculado sozinho em volta do desenho.
const CORES = { o: OSSO, c: FAISCA, n: NEVOA, k: VOID, d: '#0b6f75' }

function grade(linhas) {
  return linhas.map(l => l.padEnd(16, '.').split(''))
}

function contornar(g) {
  const out = g.map(r => r.slice())
  for (let y = 0; y < 16; y += 1) {
    for (let x = 0; x < 16; x += 1) {
      if (g[y][x] !== '.') continue
      const viz = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g[y + dy]?.[x + dx] && g[y + dy][x + dx] !== '.')
      if (viz) out[y][x] = 'k'
    }
  }
  return out
}

function desenhar(fn) {
  const g = Array.from({ length: 16 }, () => Array(16).fill('.'))
  fn((x, y, c = 'o') => {
    if (x >= 0 && x < 16 && y >= 0 && y < 16) g[y][x] = c
  })
  return g
}

const SETA = grade([
  'k',
  'kk',
  'kck',
  'kook',
  'koook',
  'kooook',
  'koooook',
  'kooooook',
  'koooooook',
  'kooooookkk',
  'kookook',
  'kokkook',
  'kk.kook',
  'k...kook',
  '.....kook',
  '......kk',
])

const MAO = contornar(desenhar(p => {
  for (let y = 1; y <= 8; y += 1) { p(5, y); p(6, y) } // indicador
  for (let y = 4; y <= 8; y += 1) { p(8, y); p(9, y) } // médio
  for (let y = 5; y <= 8; y += 1) { p(11, y); p(12, y) } // anelar
  for (let y = 8; y <= 12; y += 1) for (let x = 3; x <= 12; x += 1) p(x, y) // palma
  for (let y = 7; y <= 10; y += 1) { p(2, y); p(3, y) } // polegar
  for (let x = 5; x <= 11; x += 1) { p(x, 13); p(x, 14, 'c') } // punho com a faísca
  p(4, 13)
}))

const TEXTO = contornar(desenhar(p => {
  for (let x = 5; x <= 10; x += 1) { p(x, 1, 'c'); p(x, 14, 'c') }
  for (let y = 2; y <= 13; y += 1) { p(7, y, 'c'); p(8, y, 'c') }
}))

// pontos de uma roda girando (pra "ocupado")
const RODA = [[7, 1], [11, 3], [13, 7], [11, 11], [7, 13], [3, 11], [1, 7], [3, 3]]
function quadroOcupado(i) {
  return contornar(desenhar(p => {
    RODA.forEach(([x, y], k) => {
      const dist = (i - k + 8) % 8
      const cor = dist === 0 ? 'c' : dist === 1 ? 'd' : 'n'
      p(x, y, cor); p(x + 1, y, cor); p(x, y + 1, cor); p(x + 1, y + 1, cor)
    })
  }))
}

// seta com três pontinhos no canto, acendendo em sequência (pra "iniciando")
const MINI = [[10, 14], [12, 14], [14, 14]]
function quadroIniciando(i) {
  const g = SETA.map(r => r.slice())
  const extra = desenhar(p => {
    MINI.forEach(([x, y], k) => {
      const cor = k === i ? 'c' : 'n'
      p(x, y, cor)
    })
  })
  const comContorno = contornar(extra)
  for (let y = 0; y < 16; y += 1) for (let x = 9; x < 16; x += 1) if (comContorno[y][x] !== '.') g[y][x] = comContorno[y][x]
  return g
}

function hex(c) {
  const n = parseInt(c.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

// .cur de 32 x 32, 32 bits com alfa
function cur(g, hx, hy) {
  const S = 32
  const header = Buffer.alloc(40)
  header.writeUInt32LE(40, 0)
  header.writeInt32LE(S, 4)
  header.writeInt32LE(S * 2, 8)
  header.writeUInt16LE(1, 12)
  header.writeUInt16LE(32, 14)
  const pixels = Buffer.alloc(S * S * 4)
  const mascara = Buffer.alloc(S * 4) // 1 bit por pixel, linhas de 4 bytes: tudo 0 (o alfa manda)
  for (let y = 0; y < S; y += 1) {
    for (let x = 0; x < S; x += 1) {
      const c = g[Math.floor(y / 2)][Math.floor(x / 2)]
      const o = ((S - 1 - y) * S + x) * 4 // de baixo pra cima
      if (c === '.') continue
      const [r, gg, b] = hex(CORES[c])
      pixels[o] = b; pixels[o + 1] = gg; pixels[o + 2] = r; pixels[o + 3] = 255
    }
  }
  const img = Buffer.concat([header, pixels, mascara])
  const dir = Buffer.alloc(6 + 16)
  dir.writeUInt16LE(0, 0)
  dir.writeUInt16LE(2, 2) // 2 = cursor
  dir.writeUInt16LE(1, 4)
  dir.writeUInt8(S, 6)
  dir.writeUInt8(S, 7)
  dir.writeUInt16LE(hx * 2, 10)
  dir.writeUInt16LE(hy * 2, 12)
  dir.writeUInt32LE(img.length, 14)
  dir.writeUInt32LE(22, 18)
  return Buffer.concat([dir, img])
}

function chunk(id, data) {
  const h = Buffer.alloc(8)
  h.write(id, 0, 'ascii')
  h.writeUInt32LE(data.length, 4)
  const pad = data.length % 2 ? Buffer.alloc(1) : Buffer.alloc(0)
  return Buffer.concat([h, data, pad])
}

// .ani: vários .cur em sequência; jiffies = 1/60 s por quadro
function ani(quadros, hx, hy, jiffies) {
  const anih = Buffer.alloc(36)
  anih.writeUInt32LE(36, 0)
  anih.writeUInt32LE(quadros.length, 4)
  anih.writeUInt32LE(quadros.length, 8)
  anih.writeUInt32LE(jiffies, 28)
  anih.writeUInt32LE(1, 32) // AF_ICON
  const fram = Buffer.concat([Buffer.from('fram', 'ascii'), ...quadros.map(q => chunk('icon', cur(q, hx, hy)))])
  const corpo = Buffer.concat([Buffer.from('ACON', 'ascii'), chunk('anih', anih), chunk('LIST', fram)])
  return chunk('RIFF', corpo)
}

// ---------------------------------------------------------------- gravar
const { html, css } = buildScene()

// papel de parede "Layered" do Seelen UI: html (sanitizado pelo Seelen) + css
const indent = s => s.split('\n').map(l => `    ${l}`).join('\n')
mkdirSync(join(TEMA, 'seelen', 'papel-de-parede'), { recursive: true })
writeFileSync(join(TEMA, 'seelen', 'papel-de-parede', 'metadata.yml'), [
  '# Gerado por ferramentas/gerar.mjs: não edite à mão.',
  'id: "@bytecode/cidade-pixel"',
  'metadata:',
  '  displayName: Bytecode · terminal noturno',
  '  description: Tela preta com uma cidade de pixel bem escura no pé e, no centro, um terminal que digita e apaga uma cheat sheet de Linux, com um comentário explicando cada comando.',
  '  tags:',
  '    - bytecode',
  '    - pixel',
  'type: Layered',
  'html: |-',
  indent(html),
  'css: |-',
  indent(css),
  '',
].join('\n'))

// páginas pra tirar as imagens estáticas: o papel de parede de reserva do Windows (com o primeiro comando
// escrito) e o fundo do Windows Terminal (a cena "anoitecer", sem texto atrás do que você digita)
mkdirSync(join(TEMA, 'windows'), { recursive: true })
const pagina = (corpo, estilo) => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
@font-face{font-family:"Departure Mono";src:url("../fontes/departure-mono-latin-400-normal.ttf")}
html,body{margin:0;height:100%;background:${FUNDO};overflow:hidden}
${estilo}
*{animation-play-state:paused!important}
</style></head><body>${corpo}</body></html>
`
writeFileSync(join(TEMA, 'windows', 'papel-de-parede.html'), pagina(html,
  `${css}\n.bt-l0{opacity:1!important}.bt-t0{width:auto!important}`))
// tela de bloqueio: a mesma cena, com um comando que tira o acesso no lugar da cheat sheet
const [trancar, motivo] = ['chmod 000 ./this-pc', 'no read, no write, no entry. for anyone']
const fixa = `<div class="bt"><div class="bt-l" style="width:${trancar.length + motivo.length + 7}ch;opacity:1">` +
  `<span class="bt-p">$</span><span class="bt-t" style="width:auto">${escapar(trancar)}<span class="bt-cm">  # ${escapar(motivo)}</span></span><span class="bt-c"></span></div></div>`
writeFileSync(join(TEMA, 'windows', 'tela-de-bloqueio.html'), pagina(html.replace(/<div class="bt">.*<\/div>/s, () => fixa), css))
const noite = anoitecer()
writeFileSync(join(TEMA, 'windows', 'terminal-anoitecer.html'), pagina(noite.svg,
  `body{background:${VOID}}.bc-cena{position:absolute;inset:0;width:100%;height:100%;display:block}\n${noite.css}`))
// demo do GitHub Pages (demo/index.html na raiz do repositório): o papel de parede rodando no navegador
const RAIZ = join(TEMA, '..', '..', '..')
mkdirSync(join(RAIZ, 'demo'), { recursive: true })
writeFileSync(join(RAIZ, 'demo', 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>bytecode-themes · desktop wallpaper · Bytecode Studio</title>
<meta name="description" content="The animated Windows wallpaper of bytecode-themes: a pixel-art city at night and a terminal typing a Linux cheat sheet. By Bytecode Studio." />
<link rel="icon" href="../assets/favicon.svg" type="image/svg+xml" />
<style>
@font-face{font-family:"Departure Mono";src:url("../windows/temas/bytecode/fontes/departure-mono-latin-400-normal.ttf")}
html,body{margin:0;height:100%;background:${FUNDO};overflow:hidden}
${css}
.bc-rotulo{position:fixed;left:16px;bottom:14px;z-index:2;font:12px/1.4 "Departure Mono",ui-monospace,monospace;color:${NEVOA};text-decoration:none;opacity:.7}
.bc-rotulo b{color:${FAISCA};font-weight:400}
.bc-rotulo:hover{opacity:1}
</style>
</head>
<body>
${html}
<a class="bc-rotulo" href="https://github.com/Bytecode-Studio/bytecode-themes"><b>&gt;</b> bytecode-themes · Windows wallpaper</a>
</body>
</html>
`)

// cursores
const pasta = join(TEMA, 'windows', 'cursores')
mkdirSync(pasta, { recursive: true })
writeFileSync(join(pasta, 'bytecode-seta.cur'), cur(SETA, 0, 0))
writeFileSync(join(pasta, 'bytecode-mao.cur'), cur(MAO, 5, 0))
writeFileSync(join(pasta, 'bytecode-texto.cur'), cur(TEXTO, 7, 8))
writeFileSync(join(pasta, 'bytecode-ocupado.ani'), ani([0, 1, 2, 3, 4, 5, 6, 7].map(quadroOcupado), 7, 7, 6))
writeFileSync(join(pasta, 'bytecode-iniciando.ani'), ani([0, 1, 2].map(quadroIniciando), 0, 0, 14))

// prévia dos cursores em texto, pra conferir o desenho
const previa = [['seta', SETA], ['mão', MAO], ['texto', TEXTO], ['ocupado', quadroOcupado(0)], ['iniciando', quadroIniciando(0)]]
  .map(([n, g]) => `${n}\n${g.map(r => r.join('')).join('\n')}`).join('\n\n')
writeFileSync(join(pasta, 'previa.txt'), `${previa}\n`)

console.log(`papel de parede: ${html.length + css.length} bytes; cursores em ${pasta}`)
