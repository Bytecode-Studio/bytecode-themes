# Prompt Bytecode para PowerShell. Carregado pelo $PROFILE; instalado pelo aplicar-tema.
#
#   ■ dev em ~\projetos\site no main ●
#   › _
#
# A faísca fica ciano quando o último comando deu certo e vermelha quando falhou.
# As cores do que você digita (PSReadLine) seguem a paleta da marca.

$global:BcEsc = [char]27
function global:Bc-Cor([int]$R, [int]$G, [int]$B) { "$global:BcEsc[38;2;$R;$G;${B}m" }

$global:BcFaisca = Bc-Cor 5 245 255
$global:BcOsso = Bc-Cor 244 241 234
$global:BcNevoa = Bc-Cor 154 152 168
$global:BcAmbar = Bc-Cor 255 178 46
$global:BcVioleta = Bc-Cor 169 139 255
$global:BcErro = Bc-Cor 255 77 94
$global:BcFim = "$global:BcEsc[0m"
$global:BcTemGit = [bool](Get-Command git -ErrorAction SilentlyContinue)

function global:prompt {
    $ok = $?
    $codigo = $global:LASTEXITCODE
    $faisca = if ($ok) { "$global:BcFaisca■$global:BcFim" } else { "$global:BcErro■$global:BcFim" }

    $pasta = $ExecutionContext.SessionState.Path.CurrentLocation.Path
    if ($pasta.StartsWith($HOME, [StringComparison]::OrdinalIgnoreCase)) { $pasta = '~' + $pasta.Substring($HOME.Length) }

    $git = ''
    if ($global:BcTemGit -and $ExecutionContext.SessionState.Path.CurrentLocation.Provider.Name -eq 'FileSystem') {
        $branch = git symbolic-ref --short -q HEAD 2>$null
        if ($branch) {
            $sujo = if (git status --porcelain --untracked-files=no 2>$null | Select-Object -First 1) { " $global:BcAmbar●$global:BcFim" } else { '' }
            $git = " ${global:BcNevoa}no$global:BcFim $global:BcAmbar$branch$global:BcFim$sujo"
        }
    }

    $erro = if (-not $ok -and $codigo) { " $global:BcErro✕ $codigo$global:BcFim" } else { '' }
    $global:LASTEXITCODE = $codigo
    $Host.UI.RawUI.WindowTitle = $pasta

    "`n$faisca $global:BcEsc[1m$global:BcOsso$env:USERNAME$global:BcFim ${global:BcNevoa}em$global:BcFim $global:BcVioleta$pasta$global:BcFim$git$erro`n$global:BcFaisca›$global:BcFim "
}

if (Get-Module -ListAvailable PSReadLine) {
    try {
        Set-PSReadLineOption -Colors @{
            Command   = Bc-Cor 5 245 255
            Parameter = Bc-Cor 154 152 168
            String    = Bc-Cor 255 178 46
            Number    = Bc-Cor 182 255 59
            Variable  = Bc-Cor 169 139 255
            Comment   = Bc-Cor 92 90 106
            Keyword   = Bc-Cor 255 46 126
            Operator  = Bc-Cor 205 202 214
            Type      = Bc-Cor 143 216 255
            Member    = Bc-Cor 244 241 234
            Default   = Bc-Cor 244 241 234
            Emphasis  = Bc-Cor 5 245 255
            Error     = Bc-Cor 255 77 94
        }
        Set-PSReadLineOption -ContinuationPrompt "$global:BcNevoa· $global:BcFim"
    } catch { }
}
