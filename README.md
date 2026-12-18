<p align="center">
  <a href="https://bytecodestudio.company"><img src="assets/bytecode-logo.svg" alt="Bytecode Studio" height="48"></a>
</p>

<h1 align="center">bytecode-themes</h1>

<p align="center">
  <b>The Bytecode Studio look, for your desktop and your tools.</b><br>
  A pixel-art Windows 11 desktop and a Claude Code theme: dark void, bone text, one cyan spark, stepped corners.<br>
  <b>One command to apply, one to undo.</b>
</p>

<p align="center">
  <a href="https://bytecode-studio.github.io/bytecode-themes/demo/"><b>Live wallpaper</b></a> ·
  <a href="#windows">Windows</a> ·
  <a href="#claude-code">Claude Code</a> ·
  <a href="README.pt-BR.md">Português</a>
</p>

---

- **A dock that feels like a Mac.** On [Seelen UI](https://github.com/eythaann/Seelen-UI): magnification that pushes the neighbors aside, a pixel glass frame with a cyan spark running along its edge, and a top bar in a pixel monospace font.
- **A wallpaper that types.** A pixel-art city at night and, in the middle of the screen, a terminal typing and erasing a Linux cheat sheet: 100+ commands, each one with a comment saying what it does. Pure CSS.
- **Everything matches.** Pixel cursors, dark mode with a cyan accent, the brand fonts, a Windows Terminal scheme with a pixel-art background, and prompts for PowerShell, Git Bash and WSL bash.
- **Safe to try.** No admin rights, no system patches. Your original settings are saved before anything changes, and one command puts them back. Skip any part you don't want.
- **Claude Code too.** The same night city, animated, behind the Claude Code desktop app, with brand colors, frosted glass panels and stepped speech bubbles. Installs as a plugin straight from this repository.

<p align="center">
  <a href="https://bytecode-studio.github.io/bytecode-themes/demo/"><img src="assets/demo.png" alt="The bytecode-themes Windows wallpaper: a black screen, a dark pixel-art city along the bottom and, in the center, a terminal line reading: ls -lah, list every file, with sizes in human units" width="720"></a>
</p>

## Windows

### What it changes

| Part | How |
| --- | --- |
| Dock + top bar | A CSS theme for [Seelen UI](https://github.com/eythaann/Seelen-UI), which replaces the taskbar. |
| Animated wallpaper | An HTML + CSS wallpaper, rendered by Seelen UI. It pauses when windows cover the screen. |
| Dark mode, accent color, fallback wallpaper, cursors | A native Windows `.theme` file. |
| Lock screen | The wallpaper scene as a still image with a fitting command (`chmod 000 ./this-pc`), set through the Windows API. If Windows Spotlight is on, the script opens Settings so you can switch to Picture. `-Reverter` restores the previous image; Windows Spotlight or a slideshow has to be picked again in Settings. |
| Windows Terminal | Color scheme, tab theme, JetBrains Mono, the pixel-art city in the background, and a Git Bash profile. |
| Shells | A two-line prompt for PowerShell, Git Bash and WSL bash, plus brand syntax colors in PowerShell. |
| Fonts | Pixelify Sans, Departure Mono, Silkscreen, Space Grotesk and JetBrains Mono, installed for your user only. A login task (`HKCU\...\Run`, no admin) loads them each time you sign in; `-Reverter` removes it. |

The details:

- **Dock:** pixel glass frame with stepped corners. The icon under the mouse grows out of the frame and the next ones grow a little, pushing the rest aside. Icons hop twice when they appear. Open apps get a dot, the focused one a glowing cyan bar, and an app asking for attention blinks amber. The media player is taken out of the dock (`-Reverter` brings it back).
- **Top bar:** a dark strip in Departure Mono, upper case, with a blinking cyan cursor and a cyan line that sweeps its bottom edge now and then.
- **Wallpaper:** almost monochrome. Black, a very dark city with a few lit windows, and the cheat sheet in small type. Only the prompt and the cursor are cyan. Each command stays 7 seconds.
- **Cursors:** pixel arrow, hand, text beam, a spinning "busy" wheel and a three-dot "working in background", all with a dark outline.
- **Prompt:** `■ user in folder on branch ●` then `›` on the next line. The square turns red, with the exit code, when the last command fails. The amber `●` means uncommitted changes.

### Requirements

- Windows 11 (built and tested there; Windows 10 may work).
- [Seelen UI](https://github.com/eythaann/Seelen-UI), opened at least once:

```powershell
winget install --id Seelen.SeelenUI -e
```

- Windows Terminal and Git for Windows are optional. Parts for apps you don't have are skipped.

### Install

Clone the repository (or download it as a zip) and run, from PowerShell:

```powershell
git clone https://github.com/Bytecode-Studio/bytecode-themes.git
```

```powershell
cd bytecode-themes\windows
```

```powershell
powershell -ExecutionPolicy Bypass -File .\aplicar-tema.ps1
```

Windows Settings opens for a few seconds (that is Windows applying the `.theme` file) and Seelen UI restarts. Open a new terminal to see the prompt.

From **WSL**, the `aplicar-tema` script does the same and also sets up the prompt of your WSL bash:

```bash
./windows/aplicar-tema
```

### Options

| PowerShell, after `-File .\aplicar-tema.ps1` | WSL | |
| --- | --- | --- |
| (nothing) | `./aplicar-tema` | Apply the `bytecode` theme. |
| `-Reverter` | `./aplicar-tema --reverter` | Put everything back the way it was before the first apply. |
| `-Pular terminal,shell` | `./aplicar-tema --pular terminal,shell` | Apply without touching some parts: `fontes` (fonts), `seelen`, `terminal`, `shell`, `windows`, `bloqueio` (lock screen). |
| `-Tema <name>` | `./aplicar-tema <name>` | Apply another theme from `windows/temas`. |
| | `./aplicar-tema --lista` | List the themes. |

### How it stays safe

- **Your settings are saved first.** On the first apply, the Seelen UI, Windows Terminal and Windows theme settings are copied to `%LOCALAPPDATA%\bytecode-themes\temas\_original`. Applying again never overwrites that copy. `-Reverter` restores it and deletes it.
- **No admin, no patches.** Everything is per user: `HKCU` registry keys, your user's font folder, and the apps' own settings files. A Windows update can't break it.
- **Your profiles are edited in one marked block.** In `$PROFILE`, `~/.bashrc` and `~/.bash_profile` the theme only adds a block between `# >>> bytecode-themes >>>` and `# <<< bytecode-themes <<<`, and `-Reverter` removes just that block.
- **Motion follows the system.** With Windows animation effects off (reduced motion), the wallpaper and the dock stand still. Seelen UI also cuts effects on battery (its performance mode).

### Make it yours

| What | Where |
| --- | --- |
| Dock (magnification, frame, spacing, indicators) | [`windows/temas/bytecode/seelen/tema/styles/dock.scss`](windows/temas/bytecode/seelen/tema/styles/dock.scss) |
| Top bar | [`windows/temas/bytecode/seelen/tema/styles/barra.scss`](windows/temas/bytecode/seelen/tema/styles/barra.scss) |
| Colors and frames of every widget | [`windows/temas/bytecode/seelen/tema/styles/compartilhado.scss`](windows/temas/bytecode/seelen/tema/styles/compartilhado.scss) |
| Dock and bar sizes, items removed from the dock | [`windows/temas/bytecode/seelen/config.json`](windows/temas/bytecode/seelen/config.json) |
| Wallpaper, cheat sheet commands, cursors | [`windows/temas/bytecode/ferramentas/gerar.mjs`](windows/temas/bytecode/ferramentas/gerar.mjs) |
| Dark mode, accent, fallback wallpaper | [`windows/temas/bytecode/windows/bytecode.theme`](windows/temas/bytecode/windows/bytecode.theme) |
| Windows Terminal | [`windows/temas/bytecode/windows/terminal.json`](windows/temas/bytecode/windows/terminal.json) |
| Prompts | [`windows/temas/bytecode/shell/`](windows/temas/bytecode/shell/) |

In the dock, `size` (in `config.json`) is the size of a magnified icon. At rest an icon is 58% of that (`--bc-repouso` in `dock.scss`).

After an edit, run the apply command again. To inspect the dock or the bar live, click it and press `Ctrl + Shift + I` (Seelen UI's developer tools).

The wallpaper, the Windows Terminal background and the cursors come from code:

```bash
node windows/temas/bytecode/ferramentas/gerar.mjs
```

```bash
node windows/temas/bytecode/ferramentas/imagens.mjs
```

`gerar.mjs` writes the Seelen wallpaper, the cursors, the pages behind the static images and [`demo/index.html`](demo/index.html). `imagens.mjs` takes the static images with a headless Chrome (see the top of the file for setup).

To make another theme, copy `windows/temas/bytecode` to `windows/temas/<name>`, change the `id` in both `seelen/*/metadata.yml` files (format `@creator/name`) and the wallpaper collection in `seelen/config.json`, then apply it with `-Tema <name>`.

## Claude Code

<p align="center">
  <img src="assets/claude-code.png" alt="The Claude Code theme background: a dark sky with a few stars, a dithered pixel horizon going from violet to cyan, and a pixel-art city with lit windows" width="720">
</p>

A theme for the Claude Code **desktop app** (the Code tab):

- **Colors** (dark mode): void, charcoal and graphite surfaces, bone and mist text, the cyan spark `#05f5ff` as the accent.
- **Animated background:** a dark sky with a few stars, a dithered pixel horizon from violet to cyan, and a pixel city whose windows turn on and off at random while cyan sparks rise from it.
- **Frosted dark glass** on the panels, so the city shows through.
- **Speech bubbles:** yours has stepped pixel corners and a spark at its foot. Claude's has square corners and a graphite border. Titles and tool calls use a monospace font.

The terminal and the editor extensions don't draw themes: it shows in the desktop app (and the mobile app).

### Install

```bash
claude plugin marketplace add Bytecode-Studio/bytecode-themes
```

```bash
claude plugin install bytecode-theme@bytecode-themes --scope user
```

It shows up in the next session you open. To turn it off, on again, or remove it:

```bash
claude plugin disable bytecode-theme@bytecode-themes
```

```bash
claude plugin enable bytecode-theme@bytecode-themes
```

```bash
claude plugin uninstall bytecode-theme@bytecode-themes
```

In the app you can also use **+** next to the prompt box, then **Plugins**.

### Make it yours

Everything is in [`claude-code/hooks/register.tsx`](claude-code/hooks/register.tsx):

- **Colors:** the constants at the top (`VOID`, `OSSO`, `FAISCA`...) and the `makeColors` call. Don't write the app's colors by hand: `makeColors` builds about 100 of them from a few and flags poor contrast.
- **Background:** `buildScene()` draws the SVG once. The horizon height, the city, the windows and the sparks are numbers in there.
- **Bubbles and glass:** the `LOOK` object (`style` and `backdrop.glass`).

To try your changes, add your clone as a local marketplace instead (`claude plugin marketplace add ./bytecode-themes`) and run `/reload-plugins` in a session after each edit.

## Repository

```
windows/
  aplicar-tema.ps1          apply / undo on Windows (PowerShell)
  aplicar-tema              the same, from WSL (also sets up the WSL bash prompt)
  temas/bytecode/
    seelen/                 dock and bar theme, animated wallpaper, Seelen settings
    windows/                .theme file, cursors, fallback wallpaper, Windows Terminal settings
    shell/                  PowerShell and bash prompts, Git Bash (mintty) colors
    fontes/                 the fonts and their licenses
    ferramentas/            generators for the wallpaper, cursors, images and fonts
claude-code/                the Claude Code plugin
.claude-plugin/             makes this repository a Claude Code plugin marketplace
demo/                       the live wallpaper (GitHub Pages)
```

The scripts, file names and code comments are in Portuguese, the studio's language. The commands above are all you need.

## Made by Bytecode Studio

bytecode-themes is made by [**Bytecode Studio**](https://bytecodestudio.company), an indie studio making games that run in the browser. It is the look we work in every day.

- **Play The Rage**, our zombie extraction shooter: [the-rage.company/play](https://the-rage.company/play) · [about the game](https://bytecodestudio.company/the-rage)
- **Devlog**: [bytecodestudio.company/blog](https://bytecodestudio.company/blog)
- **Instagram**: [@bytecode.std](https://www.instagram.com/bytecode.std/)

## License

[MIT](LICENSE) © Bytecode Studio, except:

- The fonts in [`windows/temas/bytecode/fontes/`](windows/temas/bytecode/fontes/) are under the SIL Open Font License 1.1, by their authors (license files next to them).
- [`claude-code/hooks/make-colors.js`](claude-code/hooks/make-colors.js) and its `.d.ts` are generated by Claude Code's theme tooling and are included unchanged, as that tooling asks. They are not covered by this license.
