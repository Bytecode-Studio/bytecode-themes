<p align="center">
  <a href="https://bytecodestudio.company"><img src="assets/bytecode-logo.svg" alt="Bytecode Studio" height="48"></a>
</p>

<h1 align="center">bytecode-themes</h1>

<p align="center">
  <b>O visual da Bytecode Studio, no seu desktop e nas suas ferramentas.</b><br>
  Um Windows 11 em pixel art e um tema para o Claude Code: fundo vazio, texto osso, uma faísca ciano, cantos em degrau.<br>
  <b>Um comando para aplicar, outro para desfazer.</b>
</p>

<p align="center">
  <a href="https://bytecode-studio.github.io/bytecode-themes/demo/"><b>Papel de parede ao vivo</b></a> ·
  <a href="#windows">Windows</a> ·
  <a href="#claude-code">Claude Code</a> ·
  <a href="README.md">English</a>
</p>

---

- **Uma dock com cara de Mac.** No [Seelen UI](https://github.com/eythaann/Seelen-UI): lupa que empurra os vizinhos pro lado, moldura de vidro em pixel com uma faísca ciano andando pela borda e uma barra superior em fonte mono de pixel.
- **Um papel de parede que digita.** Uma cidade de pixel à noite e, no centro da tela, um terminal digitando e apagando uma cheat sheet de Linux: mais de 100 comandos, cada um com um comentário dizendo o que faz. Só CSS.
- **Tudo combina.** Cursores de pixel, modo escuro com destaque ciano, as fontes da marca, um esquema do Windows Terminal com fundo em pixel art e prompts para PowerShell, Git Bash e bash do WSL.
- **Pode testar sem medo.** Sem administrador e sem mexer no sistema. Suas configurações originais são guardadas antes de qualquer mudança, e um comando devolve tudo. Pule as partes que não quiser.
- **Claude Code também.** A mesma cidade à noite, animada, atrás do app desktop do Claude Code, com as cores da marca, painéis de vidro fosco e balões em degrau. Instala como plugin direto deste repositório.

<p align="center">
  <a href="https://bytecode-studio.github.io/bytecode-themes/demo/"><img src="assets/demo.png" alt="O papel de parede do bytecode-themes: tela preta, uma cidade de pixel bem escura no pé e, no centro, uma linha de terminal: ls -lah, list every file, with sizes in human units" width="720"></a>
</p>

## Windows

### O que muda

| Parte | Como |
| --- | --- |
| Dock + barra superior | Um tema CSS para o [Seelen UI](https://github.com/eythaann/Seelen-UI), que substitui a barra de tarefas. |
| Papel de parede animado | HTML + CSS desenhado pelo Seelen UI. Pausa quando janelas cobrem a tela. |
| Modo escuro, cor de destaque, papel de parede de reserva, cursores | Um arquivo `.theme` nativo do Windows. |
| Tela de bloqueio | A cena do papel de parede, parada, com um comando a caráter (`chmod 000 ./this-pc`), aplicada pela API do Windows. Com o Destaque do Windows ligado, o script abre as Configurações para você escolher Imagem. O `-Reverter` devolve a imagem anterior; Destaque do Windows ou apresentação de slides precisam ser escolhidos de novo nas Configurações. |
| Windows Terminal | Esquema de cores, tema das abas, JetBrains Mono, a cidade de pixel no fundo e um perfil de Git Bash. |
| Shells | Prompt de duas linhas no PowerShell, no Git Bash e no bash do WSL, e cores de sintaxe da marca no PowerShell. |
| Fontes | Pixelify Sans, Departure Mono, Silkscreen, Space Grotesk e JetBrains Mono, instaladas só para o seu usuário. Uma tarefa de login (`HKCU\...\Run`, sem administrador) carrega as fontes toda vez que você entra no Windows; o `-Reverter` a remove. |

Os detalhes:

- **Dock:** moldura de vidro em pixel com cantos em degrau. O ícone sob o mouse cresce e sai da moldura, e os próximos crescem um pouco, empurrando os outros. Os ícones dão dois pulinhos quando aparecem. App aberto ganha um ponto, o app em foco um traço ciano que brilha, e app pedindo atenção pisca em âmbar. O player de mídia sai da dock (o `-Reverter` devolve).
- **Barra superior:** faixa escura em Departure Mono, caixa alta, com um cursor ciano piscando e um risco ciano que varre a borda de baixo de tempos em tempos.
- **Papel de parede:** quase monocromático. Preto, uma cidade bem escura com poucas janelas acesas e a cheat sheet em letra pequena. Só o prompt e o cursor são ciano. Cada comando fica 7 segundos.
- **Cursores:** seta, mãozinha e cursor de texto em pixel, uma roda girando para "ocupado" e três pontinhos para "trabalhando em segundo plano", todos com contorno escuro.
- **Prompt:** `■ usuário em pasta no branch ●` e `›` na linha de baixo. O quadradinho fica vermelho, com o código de saída, quando o último comando falha. O `●` âmbar indica alterações não commitadas.

### Requisitos

- Windows 11 (feito e testado nele; o Windows 10 pode funcionar).
- [Seelen UI](https://github.com/eythaann/Seelen-UI), aberto pelo menos uma vez:

```powershell
winget install --id Seelen.SeelenUI -e
```

- Windows Terminal e Git for Windows são opcionais. As partes de apps que você não tem são puladas.

### Instalar

Clone o repositório (ou baixe o zip) e rode, no PowerShell:

```powershell
git clone https://github.com/Bytecode-Studio/bytecode-themes.git
```

```powershell
cd bytecode-themes\windows
```

```powershell
powershell -ExecutionPolicy Bypass -File .\aplicar-tema.ps1
```

As Configurações do Windows abrem por alguns segundos (é o próprio Windows aplicando o `.theme`) e o Seelen UI reinicia. Abra um terminal novo para ver o prompt.

No **WSL**, o script `aplicar-tema` faz o mesmo e ainda configura o prompt do bash do WSL:

```bash
./windows/aplicar-tema
```

### Opções

| PowerShell, depois de `-File .\aplicar-tema.ps1` | WSL | |
| --- | --- | --- |
| (nada) | `./aplicar-tema` | Aplica o tema `bytecode`. |
| `-Reverter` | `./aplicar-tema --reverter` | Volta tudo ao que era antes da primeira aplicação. |
| `-Pular terminal,shell` | `./aplicar-tema --pular terminal,shell` | Aplica sem mexer em algumas partes: `fontes`, `seelen`, `terminal`, `shell`, `windows`, `bloqueio` (tela de bloqueio). |
| `-Tema <nome>` | `./aplicar-tema <nome>` | Aplica outro tema de `windows/temas`. |
| | `./aplicar-tema --lista` | Lista os temas. |

### Como ele se protege

- **Suas configurações são guardadas antes.** Na primeira aplicação, as configurações do Seelen UI, do Windows Terminal e o tema do Windows são copiados para `%LOCALAPPDATA%\bytecode-themes\temas\_original`. Aplicar de novo nunca sobrescreve essa cópia. O `-Reverter` restaura e apaga.
- **Sem administrador e sem patch.** Tudo é por usuário: registro em `HKCU`, a pasta de fontes do seu usuário e os arquivos de configuração dos próprios apps. Uma atualização do Windows não quebra o tema.
- **Seus perfis ganham só um bloco marcado.** No `$PROFILE`, no `~/.bashrc` e no `~/.bash_profile`, o tema só acrescenta um bloco entre `# >>> bytecode-themes >>>` e `# <<< bytecode-themes <<<`, e o `-Reverter` tira só esse bloco.
- **O movimento segue o sistema.** Com os efeitos de animação do Windows desligados (movimento reduzido), o papel de parede e a dock ficam parados. O Seelen UI também corta efeitos na bateria (modo de desempenho dele).

### Deixe do seu jeito

| O quê | Onde |
| --- | --- |
| Dock (lupa, moldura, espaçamento, indicadores) | [`windows/temas/bytecode/seelen/tema/styles/dock.scss`](windows/temas/bytecode/seelen/tema/styles/dock.scss) |
| Barra superior | [`windows/temas/bytecode/seelen/tema/styles/barra.scss`](windows/temas/bytecode/seelen/tema/styles/barra.scss) |
| Cores e molduras de todos os widgets | [`windows/temas/bytecode/seelen/tema/styles/compartilhado.scss`](windows/temas/bytecode/seelen/tema/styles/compartilhado.scss) |
| Tamanhos da dock e da barra, itens tirados da dock | [`windows/temas/bytecode/seelen/config.json`](windows/temas/bytecode/seelen/config.json) |
| Papel de parede, comandos da cheat sheet, cursores | [`windows/temas/bytecode/ferramentas/gerar.mjs`](windows/temas/bytecode/ferramentas/gerar.mjs) |
| Modo escuro, destaque, papel de parede de reserva | [`windows/temas/bytecode/windows/bytecode.theme`](windows/temas/bytecode/windows/bytecode.theme) |
| Windows Terminal | [`windows/temas/bytecode/windows/terminal.json`](windows/temas/bytecode/windows/terminal.json) |
| Prompts | [`windows/temas/bytecode/shell/`](windows/temas/bytecode/shell/) |

Na dock, o `size` (no `config.json`) é o tamanho do ícone ampliado. Parado, o ícone tem 58% disso (`--bc-repouso` no `dock.scss`).

Depois de editar, rode o comando de aplicar de novo. Para inspecionar a dock ou a barra ao vivo, clique nelas e aperte `Ctrl + Shift + I` (ferramentas de desenvolvedor do Seelen UI).

O papel de parede, o fundo do Windows Terminal e os cursores saem de código:

```bash
node windows/temas/bytecode/ferramentas/gerar.mjs
```

```bash
node windows/temas/bytecode/ferramentas/imagens.mjs
```

O `gerar.mjs` escreve o papel de parede do Seelen, os cursores, as páginas das imagens estáticas e a [`demo/index.html`](demo/index.html). O `imagens.mjs` tira as imagens estáticas com um Chrome headless (veja o topo do arquivo para preparar).

Para criar outro tema, copie `windows/temas/bytecode` para `windows/temas/<nome>`, troque o `id` nos dois `seelen/*/metadata.yml` (formato `@criador/nome`) e a coleção de papéis de parede em `seelen/config.json`, e aplique com `-Tema <nome>`.

## Claude Code

<p align="center">
  <img src="assets/claude-code.png" alt="O fundo do tema do Claude Code: céu escuro com poucas estrelas, um horizonte em dither de pixel do violeta ao ciano e uma cidade de pixel com janelas acesas" width="720">
</p>

Um tema para o **app desktop** do Claude Code (aba Code):

- **Cores** (modo escuro): superfícies Vazio, Carvão e Grafite, texto Osso e Névoa, a faísca ciano `#05f5ff` como destaque.
- **Fundo animado:** céu escuro com poucas estrelas, horizonte em dither de pixel do violeta ao ciano e uma cidade de pixel cujas janelas acendem e apagam ao acaso, enquanto faíscas ciano sobem dela.
- **Vidro fosco escuro** nos painéis, para a cidade aparecer por trás.
- **Balões:** o seu tem cantos em degrau de pixel e a faísca no pé. O do Claude tem canto reto e borda Chumbo. Títulos e chamadas de ferramenta usam fonte mono.

O terminal e as extensões de editor não desenham temas: ele aparece no app desktop (e no app de celular).

### Instalar

```bash
claude plugin marketplace add Bytecode-Studio/bytecode-themes
```

```bash
claude plugin install bytecode-theme@bytecode-themes --scope user
```

O tema entra na próxima sessão que você abrir. Para desligar, ligar de novo ou remover:

```bash
claude plugin disable bytecode-theme@bytecode-themes
```

```bash
claude plugin enable bytecode-theme@bytecode-themes
```

```bash
claude plugin uninstall bytecode-theme@bytecode-themes
```

No app também dá: **+** ao lado do campo de texto, depois **Plugins**.

### Deixe do seu jeito

Tudo fica em [`claude-code/hooks/register.tsx`](claude-code/hooks/register.tsx):

- **Cores:** as constantes no topo (`VOID`, `OSSO`, `FAISCA`...) e a chamada `makeColors`. Não escreva as cores do app à mão: o `makeColors` gera umas 100 delas a partir de poucas e acusa contraste ruim.
- **Fundo:** a `buildScene()` desenha o SVG uma vez. A altura do horizonte, a cidade, as janelas e as faíscas são números lá dentro.
- **Balões e vidro:** o objeto `LOOK` (`style` e `backdrop.glass`).

Para testar suas mudanças, adicione o seu clone como marketplace local (`claude plugin marketplace add ./bytecode-themes`) e rode `/reload-plugins` numa sessão depois de cada edição.

## Repositório

```
windows/
  aplicar-tema.ps1          aplica / desfaz no Windows (PowerShell)
  aplicar-tema              o mesmo, pelo WSL (configura também o prompt do bash do WSL)
  temas/bytecode/
    seelen/                 tema da dock e da barra, papel de parede animado, configurações do Seelen
    windows/                arquivo .theme, cursores, papel de parede de reserva, Windows Terminal
    shell/                  prompts do PowerShell e do bash, cores do Git Bash (mintty)
    fontes/                 as fontes e suas licenças
    ferramentas/            geradores do papel de parede, cursores, imagens e fontes
claude-code/                o plugin do Claude Code
.claude-plugin/             faz deste repositório um marketplace de plugins do Claude Code
demo/                       o papel de parede ao vivo (GitHub Pages)
```

## Feito pela Bytecode Studio

O bytecode-themes é feito pela [**Bytecode Studio**](https://bytecodestudio.company), um estúdio indie de jogos que rodam no navegador. É o visual em que a gente trabalha todo dia.

- **Jogue The Rage**, nosso shooter de extração com zumbis: [the-rage.company/play](https://the-rage.company/play) · [sobre o jogo](https://bytecodestudio.company/the-rage)
- **Devlog**: [bytecodestudio.company/blog](https://bytecodestudio.company/blog)
- **Instagram**: [@bytecode.std](https://www.instagram.com/bytecode.std/)

## Licença

[MIT](LICENSE) © Bytecode Studio, exceto:

- As fontes em [`windows/temas/bytecode/fontes/`](windows/temas/bytecode/fontes/) estão sob a SIL Open Font License 1.1, dos seus autores (as licenças estão ao lado).
- [`claude-code/hooks/make-colors.js`](claude-code/hooks/make-colors.js) e o `.d.ts` dele são gerados pelas ferramentas de tema do Claude Code e vão sem alteração, como elas pedem. Não estão cobertos por esta licença.
