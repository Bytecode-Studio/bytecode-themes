<#
.SYNOPSIS
  Aplica (ou desfaz, com -Reverter) um tema do bytecode-themes no Windows inteiro.

.DESCRIPTION
  Rode direto do clone do repositório (powershell -ExecutionPolicy Bypass -File .\aplicar-tema.ps1) ou pelo
  comando aplicar-tema do WSL. O tema é copiado para %LOCALAPPDATA%\bytecode-themes\temas\<nome>, porque
  cursores, fontes e o Seelen leem os arquivos de lá.
  Partes, cada uma pode ser pulada com -Pular:
    fontes    instala as fontes do tema só para o seu usuário (sem admin)
    seelen    dock + barra superior + papel de parede animado (Seelen UI)
    terminal  esquema de cores, fonte, fundo, abas e perfil do Git Bash no Windows Terminal
    shell     prompt e cores no PowerShell e no Git Bash (o do bash do WSL fica com o aplicar-tema do WSL)
    windows   modo escuro, cor de destaque, papel de parede de reserva e cursores (arquivo .theme)
    bloqueio  imagem da tela de bloqueio (a cena do papel de parede, parada, com um comando fixo)
  Antes de mexer em cada parte, guarda o estado original em %LOCALAPPDATA%\bytecode-themes\temas\_original.
  -Reverter devolve tudo a esse estado. Não precisa de administrador.
#>
[CmdletBinding()]
param(
    [string]$Tema = 'bytecode',
    [switch]$Reverter,
    # partes a pular, separadas por vírgula: fontes, seelen, terminal, shell, windows, bloqueio
    [string]$Pular = ''
)

$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch { }
$Partes = @($Pular -split '[,\s]+' | ForEach-Object { $_.Trim() } | Where-Object { $_ })
foreach ($p in $Partes) {
    if ($p -notin 'fontes', 'seelen', 'terminal', 'shell', 'windows', 'bloqueio') { throw "Parte desconhecida em -Pular: $p (use fontes, seelen, terminal, shell, windows, bloqueio)" }
}
$Base      = Join-Path $env:LOCALAPPDATA 'bytecode-themes\temas'
$Pasta     = Join-Path $Base $Tema
$Original  = Join-Path $Base '_original'
$SeelenDir = Join-Path $env:APPDATA 'com.seelen.seelen-ui'
$SeelenApp = 'shell:AppsFolder\Seelen.SeelenUI_p6yyn03m1894e!App'
$Terminal  = Join-Path $env:LOCALAPPDATA 'Packages\Microsoft.WindowsTerminal_8wekyb3d8bbwe\LocalState\settings.json'
$FontesDir = Join-Path $env:LOCALAPPDATA 'Microsoft\Windows\Fonts'
$FontesReg = 'HKCU:\Software\Microsoft\Windows NT\CurrentVersion\Fonts'
$Prefixo   = 'bytecode-themes'
$LoginReg  = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'
$LoginScript = Join-Path (Split-Path $Base) 'fontes-no-login.ps1'
$Utf8      = New-Object Text.UTF8Encoding $false

New-Item -ItemType Directory -Force -Path $Original | Out-Null

function Passo([string]$Texto) { Write-Host "-> $Texto" -ForegroundColor Cyan }
function Ok([string]$Texto) { Write-Host "   $Texto" }

function Gravar-Json($Objeto, [string]$Caminho) {
    [IO.File]::WriteAllText($Caminho, ($Objeto | ConvertTo-Json -Depth 30), $Utf8)
}

function Definir($Objeto, [string]$Nome, $Valor) {
    if ($Objeto.PSObject.Properties[$Nome]) { $Objeto.$Nome = $Valor }
    else { $Objeto | Add-Member -NotePropertyName $Nome -NotePropertyValue $Valor }
}

function Objeto($Pai, [string]$Nome) {
    if (-not $Pai.PSObject.Properties[$Nome] -or $null -eq $Pai.$Nome) { Definir $Pai $Nome ([pscustomobject]@{}) }
    $Pai.$Nome
}

# Guarda o arquivo original uma única vez (aplicar de novo não sobrescreve o original com o tema).
function Guardar([string]$Arquivo, [string]$Nome) {
    $copia = Join-Path $Original $Nome
    if ((Test-Path $copia) -or (Test-Path "$copia.nao-existia")) { return }
    if (Test-Path $Arquivo) { Copy-Item $Arquivo $copia }
    else { New-Item -ItemType File -Path "$copia.nao-existia" | Out-Null }
}

# Devolve o original. Retorna $false se não havia nada guardado.
function Restaurar([string]$Arquivo, [string]$Nome) {
    $copia = Join-Path $Original $Nome
    if (Test-Path $copia) { Copy-Item $copia $Arquivo -Force; Remove-Item $copia; return $true }
    if (Test-Path "$copia.nao-existia") { Remove-Item $Arquivo -ErrorAction SilentlyContinue; Remove-Item "$copia.nao-existia"; return $true }
    $false
}

Add-Type -Namespace PcUtils -Name Win -MemberDefinition @'
[DllImport("gdi32.dll", CharSet = CharSet.Unicode)] public static extern int AddFontResource(string f);
[DllImport("gdi32.dll", CharSet = CharSet.Unicode)] public static extern bool RemoveFontResource(string f);
[DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr SendMessageTimeout(IntPtr h, uint m, UIntPtr w, IntPtr l, uint f, uint t, out UIntPtr r);
[DllImport("user32.dll")] public static extern bool SystemParametersInfo(uint a, uint p, IntPtr v, uint f);
'@

function Avisar-Fontes {
    $r = [UIntPtr]::Zero
    [PcUtils.Win]::SendMessageTimeout([IntPtr]0xffff, 0x001D, [UIntPtr]::Zero, [IntPtr]::Zero, 2, 1000, [ref]$r) | Out-Null
}

# ---------------------------------------------------------------- fontes

# Nome do registro no padrão do Windows (ex.: "JetBrains Mono Regular (TrueType)"). Com um nome inventado, a fonte
# pode sumir depois de reiniciar.
function Nome-Da-Fonte([string]$Arquivo) {
    # lê a tabela "name" do TTF (1 = família, 2 = estilo); o GlyphTypeface do WPF falha em algumas fontes
    $b = [IO.File]::ReadAllBytes($Arquivo)
    function U16($i) { $b[$i] * 256 + $b[$i + 1] }
    function U32($i) { (U16 $i) * 65536 + (U16 ($i + 2)) }
    $nomes = @{}
    foreach ($t in 0..((U16 4) - 1)) {
        $entrada = 12 + 16 * $t
        if ([Text.Encoding]::ASCII.GetString($b, $entrada, 4) -ne 'name') { continue }
        $tabela = U32 ($entrada + 8)
        $textos = $tabela + (U16 ($tabela + 4))
        foreach ($n in 0..((U16 ($tabela + 2)) - 1)) {
            $r = $tabela + 6 + 12 * $n
            $id = U16 ($r + 6)
            # plataforma 3 = Windows, texto em UTF-16 big-endian; 0x409 = inglês
            if ((U16 $r) -eq 3 -and (U16 ($r + 4)) -eq 0x409 -and ($id -eq 1 -or $id -eq 2)) {
                $nomes[$id] = [Text.Encoding]::BigEndianUnicode.GetString($b, $textos + (U16 ($r + 10)), (U16 ($r + 8)))
            }
        }
    }
    $tipo = if ([Text.Encoding]::ASCII.GetString($b, 0, 4) -eq 'OTTO') { 'OpenType' } else { 'TrueType' }
    if (-not $nomes[1]) { return "$([IO.Path]::GetFileNameWithoutExtension($Arquivo)) ($tipo)" }
    "$($nomes[1]) $($nomes[2]) ($tipo)"
}

# Em alguns PCs o Windows ignora o registro das fontes ao entrar (o Windows Terminal reclama da JetBrains Mono).
# Uma tarefa de login, só do seu usuário, carrega os arquivos de novo e avisa os programas.
function Instalar-No-Login([string[]]$Arquivos) {
    $lista = ($Arquivos | ForEach-Object { "'" + $_.Replace("'", "''") + "'" }) -join ', '
    $texto = @"
# Gerado pelo aplicar-tema.ps1 (bytecode-themes): carrega as fontes do tema ao entrar no Windows.
Add-Type -Namespace PcUtils -Name Win -MemberDefinition '[DllImport("gdi32.dll", CharSet = CharSet.Unicode)] public static extern int AddFontResource(string f); [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr SendMessageTimeout(IntPtr h, uint m, UIntPtr w, IntPtr l, uint f, uint t, out UIntPtr r);'
foreach (`$f in $lista) { if (Test-Path -LiteralPath `$f) { [PcUtils.Win]::AddFontResource(`$f) | Out-Null } }
`$r = [UIntPtr]::Zero
[PcUtils.Win]::SendMessageTimeout([IntPtr]0xffff, 0x001D, [UIntPtr]::Zero, [IntPtr]::Zero, 2, 1000, [ref]`$r) | Out-Null
"@
    New-Item -ItemType Directory -Force -Path (Split-Path $LoginScript) | Out-Null
    [IO.File]::WriteAllText($LoginScript, $texto, (New-Object Text.UTF8Encoding $true))
    $comando = "powershell.exe -WindowStyle Hidden -NoProfile -ExecutionPolicy Bypass -File `"$LoginScript`""
    Set-ItemProperty -Path $LoginReg -Name "$Prefixo-fontes" -Value $comando
}

function Remover-Do-Login {
    Remove-ItemProperty -Path $LoginReg -Name "$Prefixo-fontes" -ErrorAction SilentlyContinue
    Remove-Item $LoginScript -ErrorAction SilentlyContinue
}

# Registros de fonte que o tema criou: os que apontam pros arquivos dele (e os "bytecode-themes *" antigos).
function Registros-Das-Fontes {
    $arquivos = @(Get-ChildItem (Join-Path $Pasta 'fontes') -Filter *.ttf -ErrorAction SilentlyContinue | ForEach-Object { Join-Path $FontesDir $_.Name })
    (Get-ItemProperty $FontesReg).PSObject.Properties | Where-Object { $_.Name -like "$Prefixo *" -or $arquivos -contains $_.Value }
}

function Aplicar-Fontes {
    $origem = Join-Path $Pasta 'fontes'
    if (-not (Test-Path $origem)) { return }
    Passo 'Fontes'
    New-Item -ItemType Directory -Force -Path $FontesDir | Out-Null
    # registros que o tema já fez antes (inclusive os com o prefixo de versões antigas) são refeitos do zero
    foreach ($p in @(Registros-Das-Fontes)) { Remove-ItemProperty -Path $FontesReg -Name $p.Name }
    $instaladas = @()
    foreach ($ttf in Get-ChildItem $origem -Filter *.ttf) {
        $destino = Join-Path $FontesDir $ttf.Name
        if (-not (Test-Path $destino)) { Copy-Item $ttf.FullName $destino }
        $instaladas += $destino
        $nome = Nome-Da-Fonte $destino
        # a mesma fonte já instalada por você, de outro arquivo, fica como está
        $atual = (Get-ItemProperty $FontesReg).$nome
        if ($atual -and $atual -ne $destino) { Ok "$($ttf.BaseName): já instalada"; continue }
        Set-ItemProperty -Path $FontesReg -Name $nome -Value $destino
        [PcUtils.Win]::AddFontResource($destino) | Out-Null
        Ok $ttf.BaseName
    }
    Instalar-No-Login $instaladas
    Ok 'tarefa de login: carrega as fontes ao entrar no Windows'
    Avisar-Fontes
}

function Reverter-Fontes {
    Passo 'Fontes'
    Remover-Do-Login
    foreach ($p in @(Registros-Das-Fontes)) {
        [PcUtils.Win]::RemoveFontResource($p.Value) | Out-Null
        Remove-ItemProperty -Path $FontesReg -Name $p.Name
        Remove-Item $p.Value -ErrorAction SilentlyContinue   # em uso por algum app? fica até reiniciar
        Ok "removida $($p.Name)"
    }
    Avisar-Fontes
}

# ---------------------------------------------------------------- Seelen UI

function Seelen-Rodando { [bool](Get-Process -Name 'seelen-ui' -ErrorAction SilentlyContinue) }

function Seelen-Parar {
    if (-not (Seelen-Rodando)) { return }
    & slu.exe quit 2>$null | Out-Null
    $limite = (Get-Date).AddSeconds(20)
    while ((Seelen-Rodando) -and (Get-Date) -lt $limite) { Start-Sleep -Milliseconds 500 }
}

function Seelen-Iniciar { Start-Process explorer.exe -ArgumentList $SeelenApp }

# Itens fixos da dock ficam em data\seelen-weg\state.yml, numa lista por lado (left, center, right).
$EstadoDock = Join-Path $SeelenDir 'data\seelen-weg\state.yml'

# Tira da dock os itens dos tipos pedidos (ex.: Media, o player), com as linhas que pertencem a cada um.
function Dock-Remover([string[]]$Tipos) {
    if (-not $Tipos -or -not (Test-Path $EstadoDock)) { return @() }
    $saida = New-Object System.Collections.Generic.List[string]
    $removidos = @()
    $pulando = $false
    foreach ($linha in [IO.File]::ReadAllLines($EstadoDock)) {
        if ($linha -match '^- type: (\w+)\s*$') {
            $pulando = $Matches[1] -in $Tipos
            if ($pulando) { $removidos += $Matches[1]; continue }
        } elseif ($pulando -and $linha.StartsWith('  ')) {
            continue
        } else {
            $pulando = $false
        }
        $saida.Add($linha)
    }
    if ($removidos) { [IO.File]::WriteAllLines($EstadoDock, $saida, $Utf8) }
    $removidos
}

# Devolve à direita da dock os itens dos tipos pedidos que não estiverem lá.
function Dock-Devolver([string[]]$Tipos) {
    if (-not $Tipos -or -not (Test-Path $EstadoDock)) { return }
    $texto = [IO.File]::ReadAllText($EstadoDock)
    foreach ($tipo in $Tipos) {
        if ($texto -match "(?m)^- type: $tipo\s*$") { continue }
        $item = "- type: $tipo`n  id: $([guid]::NewGuid())"
        if ($texto -match '(?m)^right: \[\]\s*$') { $texto = $texto -replace '(?m)^right: \[\]\s*$', "right:`n$item" }
        elseif ($texto -match '(?m)^right:\s*$') { $texto = $texto -replace '(?m)^right:\s*$', "right:`n$item" }
        else { $texto = $texto.TrimEnd() + "`nright:`n$item`n" }
    }
    [IO.File]::WriteAllText($EstadoDock, $texto, $Utf8)
}

function Aplicar-Seelen {
    $origem = Join-Path $Pasta 'seelen'
    if (-not (Test-Path $origem)) { return }
    if (-not (Test-Path $SeelenDir)) { Write-Warning 'Seelen UI não encontrado (abra-o uma vez); pulando o dock.'; return }
    Passo 'Seelen UI (dock, barra superior e papel de parede animado)'
    $arquivo = Join-Path $SeelenDir 'settings.json'
    Guardar $arquivo 'seelen-settings.json'

    Seelen-Parar   # senão ele pode regravar as configurações por cima das nossas

    $temas = Join-Path $SeelenDir "themes\$Tema"
    $papeis = Join-Path $SeelenDir "wallpapers\$Tema"
    foreach ($d in $temas, $papeis) { if (Test-Path $d) { Remove-Item $d -Recurse -Force } }
    Copy-Item (Join-Path $origem 'tema') $temas -Recurse
    Copy-Item (Join-Path $origem 'papel-de-parede') $papeis -Recurse

    $c = Get-Content (Join-Path $origem 'config.json') -Raw | ConvertFrom-Json
    $s = if (Test-Path $arquivo) { Get-Content $arquivo -Raw | ConvertFrom-Json } else { [pscustomobject]@{} }

    Definir $s 'activeThemes' (@('@default/theme') + @($c.activeThemes))
    $porWidget = Objeto $s 'byWidget'
    foreach ($w in $c.byWidget.PSObject.Properties) {
        $alvo = Objeto $porWidget $w.Name
        foreach ($p in $w.Value.PSObject.Properties) { Definir $alvo $p.Name $p.Value }
    }
    # coleção de papéis de parede do tema, como padrão
    $colecoes = @(@($s.wallpaperCollections) | Where-Object { $_ -and $_.name -ne $c.wallpaperCollection.name })
    $colecoes += $c.wallpaperCollection
    Definir $s 'wallpaperCollections' $colecoes
    Definir (Objeto $porWidget '@seelen/wallpaper-manager') 'defaultCollection' $c.wallpaperCollection.id

    Gravar-Json $s $arquivo
    $tirados = Dock-Remover @($c.removerDaDock)
    if ($tirados) { Ok "tirado da dock: $($tirados -join ', ')" }
    Seelen-Iniciar
    Ok 'tema e papel de parede instalados; Seelen reiniciado'
}

function Reverter-Seelen {
    Passo 'Seelen UI'
    Seelen-Parar
    $restaurou = Restaurar (Join-Path $SeelenDir 'settings.json') 'seelen-settings.json'
    # o que o tema tirou da dock volta (sem mexer no resto: apps fixados depois continuam lá)
    $config = Join-Path $Pasta 'seelen\config.json'
    if (Test-Path $config) { Dock-Devolver @((Get-Content $config -Raw | ConvertFrom-Json).removerDaDock) }
    foreach ($d in (Join-Path $SeelenDir "themes\$Tema"), (Join-Path $SeelenDir "wallpapers\$Tema")) {
        if (Test-Path $d) { Remove-Item $d -Recurse -Force }
    }
    Seelen-Iniciar
    Ok $(if ($restaurou) { 'configuração original de volta' } else { 'tema removido' })
}

# ---------------------------------------------------------------- Windows Terminal

function Aplicar-Terminal {
    $origem = Join-Path $Pasta 'windows\terminal.json'
    if (-not (Test-Path $origem) -or -not (Test-Path $Terminal)) { return }
    Passo 'Windows Terminal'
    Guardar $Terminal 'terminal-settings.json'
    # {{PASTA}} vira a pasta instalada do tema (com as barras escapadas pro JSON)
    $pastaJson = (Join-Path $Pasta 'windows').Replace('\', '\\')
    $c = (Get-Content $origem -Raw -Encoding UTF8).Replace('{{PASTA}}', $pastaJson) | ConvertFrom-Json
    $t = Get-Content $Terminal -Raw -Encoding UTF8 | ConvertFrom-Json

    Definir $t 'schemes' (@(@($t.schemes) | Where-Object { $_ -and $_.name -ne $c.scheme.name }) + $c.scheme)
    Definir $t 'themes' (@(@($t.themes) | Where-Object { $_ -and $_.name -ne $c.theme.name }) + $c.theme)
    Definir $t 'theme' $c.theme.name
    $padrao = Objeto (Objeto $t 'profiles') 'defaults'
    foreach ($p in $c.defaults.PSObject.Properties) { Definir $padrao $p.Name $p.Value }
    # perfis com esquema próprio passam a usar o do tema
    foreach ($perfil in @($t.profiles.list)) {
        if ($perfil.PSObject.Properties['colorScheme']) { $perfil.colorScheme = $c.scheme.name }
    }
    # perfil do Git Bash, se o Git estiver instalado e ainda não houver um
    $gitBash = Join-Path $env:ProgramFiles 'Git\bin\bash.exe'
    if ($c.gitBash -and (Test-Path $gitBash) -and -not (@($t.profiles.list) | Where-Object { $_.name -eq $c.gitBash.name -or $_.guid -eq $c.gitBash.guid })) {
        $t.profiles.list = @($t.profiles.list) + $c.gitBash
        Ok 'perfil Git Bash adicionado'
    }
    Gravar-Json $t $Terminal
    Ok "esquema $($c.scheme.name) em todos os perfis"
}

function Reverter-Terminal {
    Passo 'Windows Terminal'
    if (Restaurar $Terminal 'terminal-settings.json') { Ok 'configuração original de volta' }
}

# ---------------------------------------------------------------- shells (PowerShell e Git Bash)

$MarcaIni = '# >>> bytecode-themes >>>'
$MarcaFim = '# <<< bytecode-themes <<<'

# Troca (ou tira, com -Bloco $null) o trecho entre as marcas, sem mexer no resto do arquivo.
function Bloco-No-Arquivo([string]$Arquivo, $Bloco, [System.Text.Encoding]$Codificacao, [string]$Quebra = "`r`n") {
    $texto = if (Test-Path $Arquivo) { [IO.File]::ReadAllText($Arquivo) } else { '' }
    $padrao = '(?s)\r?\n?' + [regex]::Escape($MarcaIni) + '.*?' + [regex]::Escape($MarcaFim) + '\r?\n?'
    $texto = [regex]::Replace($texto, $padrao, $Quebra)
    $texto = $texto.TrimEnd("`r", "`n")
    if ($null -ne $Bloco) {
        $texto = ($texto, $MarcaIni, $Bloco, $MarcaFim | Where-Object { $_ -ne '' }) -join $Quebra
    }
    if ($texto -eq '') {
        Remove-Item $Arquivo -ErrorAction SilentlyContinue
        return
    }
    New-Item -ItemType Directory -Force -Path (Split-Path $Arquivo) | Out-Null
    [IO.File]::WriteAllText($Arquivo, $texto + $Quebra, $Codificacao)
}

function Perfis-PowerShell {
    $docs = [Environment]::GetFolderPath('MyDocuments')
    $perfis = @(Join-Path $docs 'WindowsPowerShell\Microsoft.PowerShell_profile.ps1')
    if (Get-Command pwsh.exe -ErrorAction SilentlyContinue) { $perfis += Join-Path $docs 'PowerShell\Microsoft.PowerShell_profile.ps1' }
    $perfis
}

function Aplicar-Shell {
    $origem = Join-Path $Pasta 'shell'
    if (-not (Test-Path $origem)) { return }
    Passo 'Shells (prompt e cores)'

    $ps = Join-Path $origem 'prompt.ps1'
    if (Test-Path $ps) {
        $linha = "`$bcPrompt = Join-Path `$env:LOCALAPPDATA 'bytecode-themes\temas\$Tema\shell\prompt.ps1'; if (Test-Path `$bcPrompt) { . `$bcPrompt }"
        foreach ($perfil in Perfis-PowerShell) {
            Bloco-No-Arquivo $perfil $linha (New-Object Text.UTF8Encoding $true)
            Ok "PowerShell: $perfil"
        }
    }

    $bash = Join-Path $origem 'prompt.bash'
    if ((Test-Path $bash) -and (Test-Path (Join-Path $env:ProgramFiles 'Git\bin\bash.exe'))) {
        $linha = "bc_prompt=`"`$(cygpath `"`$LOCALAPPDATA`")/bytecode-themes/temas/$Tema/shell/prompt.bash`"; [ -f `"`$bc_prompt`" ] && . `"`$bc_prompt`""
        Bloco-No-Arquivo (Join-Path $HOME '.bashrc') $linha $Utf8 "`n"
        # o Git Bash abre como login shell e só lê o .bash_profile; ele passa a carregar o .bashrc
        $perfilBash = Join-Path $HOME '.bash_profile'
        $jaCarrega = (Test-Path $perfilBash) -and ((Get-Content $perfilBash -Raw) -match '\.bashrc' -and (Get-Content $perfilBash -Raw) -notmatch [regex]::Escape($MarcaIni))
        if (-not $jaCarrega) { Bloco-No-Arquivo $perfilBash 'test -f ~/.bashrc && . ~/.bashrc' $Utf8 "`n" }
        Ok 'Git Bash: ~/.bashrc'

        $mintty = Join-Path $origem 'minttyrc'
        if (Test-Path $mintty) {
            Guardar (Join-Path $HOME '.minttyrc') 'minttyrc'
            Copy-Item $mintty (Join-Path $HOME '.minttyrc') -Force
            Ok 'Git Bash (janela própria): ~/.minttyrc'
        }
    }
}

function Reverter-Shell {
    Passo 'Shells'
    foreach ($perfil in Perfis-PowerShell) { if (Test-Path $perfil) { Bloco-No-Arquivo $perfil $null (New-Object Text.UTF8Encoding $true) } }
    foreach ($f in '.bashrc', '.bash_profile') {
        $arq = Join-Path $HOME $f
        if (Test-Path $arq) { Bloco-No-Arquivo $arq $null $Utf8 "`n" }
    }
    if (Restaurar (Join-Path $HOME '.minttyrc') 'minttyrc') { Ok '.minttyrc original de volta' }
    Ok 'prompts originais de volta'
}

# ---------------------------------------------------------------- Windows (.theme)

function Tema-Atual { (Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Themes' -ErrorAction SilentlyContinue).CurrentTheme }

function Abrir-Tema([string]$Arquivo) {
    $antes = Tema-Atual
    Start-Process $Arquivo
    # aplicar um .theme abre as Configurações e leva alguns segundos; espera o Windows registrar o tema novo
    $limite = (Get-Date).AddSeconds(40)
    while ((Tema-Atual) -eq $antes -and (Get-Date) -lt $limite) { Start-Sleep -Milliseconds 500 }
    Start-Sleep -Seconds 3   # cursores e papel de parede terminam de aplicar depois do registro
    Get-Process -Name 'SystemSettings' -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
    if ((Tema-Atual) -eq $antes) { Write-Warning 'O Windows não confirmou a troca de tema; confira em Configurações > Personalização > Temas.' }
}

function Aplicar-Windows {
    $modelo = Join-Path $Pasta 'windows\bytecode.theme'
    if (-not (Test-Path $modelo)) { return }
    Passo 'Windows (modo escuro, cor de destaque, papel de parede e cursores)'
    $atual = (Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Themes' -ErrorAction SilentlyContinue).CurrentTheme
    if ($atual -and (Test-Path $atual) -and $atual -notlike "$Base*") { Guardar $atual 'windows.theme' }
    $saida = Join-Path $Pasta "$Tema.theme"
    $texto = (Get-Content $modelo -Raw -Encoding UTF8).Replace('{{PASTA}}', (Join-Path $Pasta 'windows'))
    [IO.File]::WriteAllText($saida, $texto, [Text.Encoding]::Unicode)
    Abrir-Tema $saida
    Ok 'tema do Windows aplicado'
}

function Reverter-Windows {
    Passo 'Windows'
    $copia = Join-Path $Original 'windows.theme'
    $tema = if (Test-Path $copia) { $copia } else { Join-Path $env:WINDIR 'Resources\Themes\dark.theme' }
    Abrir-Tema $tema
    if (Test-Path $copia) { Start-Sleep -Seconds 1; Remove-Item $copia -ErrorAction SilentlyContinue }
    Ok "tema de volta: $(Split-Path $tema -Leaf)"
}

# ---------------------------------------------------------------- tela de bloqueio

# A API do Windows pra tela de bloqueio é WinRT: funciona no Windows PowerShell 5.1, não no pwsh.
function Carregar-Bloqueio {
    Add-Type -AssemblyName System.Runtime.WindowsRuntime
    [Windows.System.UserProfile.LockScreen, Windows.System.UserProfile, ContentType = WindowsRuntime] | Out-Null
    [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime] | Out-Null
    [Windows.Storage.Streams.IInputStream, Windows.Storage.Streams, ContentType = WindowsRuntime] | Out-Null
}

function Definir-Bloqueio([string]$Imagem) {
    $tarefas = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 }
    $comResultado = $tarefas | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
    $semResultado = $tarefas | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' } | Select-Object -First 1
    $abrir = $comResultado.MakeGenericMethod([Windows.Storage.StorageFile]).Invoke($null, @([Windows.Storage.StorageFile]::GetFileFromPathAsync($Imagem)))
    $abrir.Wait()
    $semResultado.Invoke($null, @([Windows.System.UserProfile.LockScreen]::SetImageFileAsync($abrir.Result))).Wait()
}

# Copia a imagem atual da tela de bloqueio pra _original, uma única vez.
function Guardar-Bloqueio {
    $base = Join-Path $Original 'bloqueio'
    if (Test-Path "$base.*") { return }
    try {
        $como = [System.IO.WindowsRuntimeStreamExtensions].GetMethod('AsStreamForRead', [type[]]@([Windows.Storage.Streams.IInputStream]))
        $entrada = $como.Invoke($null, @([Windows.System.UserProfile.LockScreen]::GetImageStream()))
        $memoria = New-Object IO.MemoryStream
        $entrada.CopyTo($memoria)
        $entrada.Dispose()
        $bytes = $memoria.ToArray()
        $ext = if ($bytes[0] -eq 0x89) { 'png' } else { 'jpg' }
        [IO.File]::WriteAllBytes("$base.$ext", $bytes)
    } catch {
        New-Item -ItemType File -Path "$base.sem-copia" | Out-Null
    }
}

# Com o Destaque do Windows ligado, a imagem definida pela API não aparece, e mudar o registro não o desliga.
function Destaque-Ligado {
    $chave = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\ContentDeliveryManager\Subscriptions\338387'
    (Get-ItemProperty $chave -ErrorAction SilentlyContinue).SubscriptionContext -eq 'sc-mode=0'
}

function Aplicar-Bloqueio {
    $imagem = Join-Path $Pasta 'windows\tela-de-bloqueio.png'
    if (-not (Test-Path $imagem)) { return }
    Passo 'Tela de bloqueio'
    try {
        Carregar-Bloqueio
        Guardar-Bloqueio
        Definir-Bloqueio $imagem
        Ok 'imagem de bloqueio do tema'
        if (Destaque-Ligado) {
            Write-Warning 'O Destaque do Windows está ligado: em "Personalizar sua tela de bloqueio", escolha Imagem.'
            Start-Process 'ms-settings:lockscreen'
        }
    } catch {
        Write-Warning "Não foi possível trocar a tela de bloqueio: $($_.Exception.Message)"
    }
}

function Reverter-Bloqueio {
    $guardados = @(Get-ChildItem (Join-Path $Original 'bloqueio.*') -ErrorAction SilentlyContinue)
    if (-not $guardados) { return }
    Passo 'Tela de bloqueio'
    if ($guardados[0].Extension -eq '.sem-copia') {
        Write-Warning 'Não havia cópia da imagem anterior; escolha outra em Configurações > Personalização > Tela de bloqueio.'
    } else {
        try {
            Carregar-Bloqueio
            Definir-Bloqueio $guardados[0].FullName
            Ok 'imagem anterior de volta (se você usava Destaque do Windows ou apresentação de slides, escolha de novo nas Configurações)'
        } catch {
            Write-Warning "Não foi possível voltar a tela de bloqueio: $($_.Exception.Message)"
            return
        }
    }
    Remove-Item $guardados[0].FullName
}

# ---------------------------------------------------------------- principal

if ($Reverter) {
    if ('seelen' -notin $Partes) { Reverter-Seelen }
    if ('terminal' -notin $Partes) { Reverter-Terminal }
    if ('shell' -notin $Partes) { Reverter-Shell }
    if ('windows' -notin $Partes) { Reverter-Windows }
    if ('bloqueio' -notin $Partes) { Reverter-Bloqueio }
    if ('fontes' -notin $Partes) { Reverter-Fontes }
    Write-Host 'Pronto: visual original de volta.' -ForegroundColor Green
    return
}

# rodando de um clone do repositório: copia o tema (sem as ferramentas de gerar) pra pasta instalada
$Clone = Join-Path $PSScriptRoot "temas\$Tema"
if ((Test-Path $Clone) -and ((Resolve-Path $Clone).Path -ne $Pasta)) {
    if (Test-Path $Pasta) { Remove-Item $Pasta -Recurse -Force }
    New-Item -ItemType Directory -Force -Path $Base | Out-Null
    Copy-Item $Clone $Pasta -Recurse
    $ferramentas = Join-Path $Pasta 'ferramentas'
    if (Test-Path $ferramentas) { Remove-Item $ferramentas -Recurse -Force }
}
if (-not (Test-Path $Pasta)) { throw "Tema não encontrado: $Tema (veja a pasta temas)" }
if ('fontes' -notin $Partes) { Aplicar-Fontes }       # antes do Seelen, que usa as fontes
if ('seelen' -notin $Partes) { Aplicar-Seelen }
if ('terminal' -notin $Partes) { Aplicar-Terminal }
if ('shell' -notin $Partes) { Aplicar-Shell }
if ('windows' -notin $Partes) { Aplicar-Windows }
if ('bloqueio' -notin $Partes) { Aplicar-Bloqueio }
Write-Host "Pronto: tema $Tema aplicado." -ForegroundColor Green
