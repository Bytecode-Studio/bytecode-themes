# Changelog

## Unreleased

- **Fonts** (`windows/`): registered under their real names, fixing Windows Terminal not finding JetBrains Mono
  after a restart. A login task (no admin) loads them each time you sign in; `-Reverter` removes it.
- **Lock screen** (`windows/`): a still of the wallpaper scene, with `chmod 000 ./this-pc` on it,
  is set as the lock screen image. Skip it with
  `-Pular bloqueio`; `-Reverter` restores the previous image.

## 1.0.0 (2026-12-16)

First public release.

- **Windows theme** (`windows/`): a macOS-style dock with magnification and a top bar on
  [Seelen UI](https://github.com/eythaann/Seelen-UI), an animated wallpaper (a pixel-art city at night and a terminal
  typing a Linux cheat sheet, pure CSS), pixel cursors, dark mode with a cyan accent, brand fonts, a Windows Terminal
  scheme with a pixel-art background, and prompts for PowerShell, Git Bash and WSL bash.
  `aplicar-tema.ps1` applies it, `-Reverter` puts everything back, `-Pular` skips parts. No admin needed.
- **Claude Code theme** (`claude-code/`): brand colors, an animated pixel-art horizon and city, frosted glass panels
  and stepped speech bubbles for the Claude Code desktop app. Installable from this repository as a plugin
  marketplace.
