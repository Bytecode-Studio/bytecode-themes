# Prompt Bytecode para bash (WSL e Git Bash). Carregado pelo ~/.bashrc; instalado pelo aplicar-tema.
#
#   ■ dev em ~/projetos/site no main ●
#   › _
#
# A faísca fica ciano quando o último comando deu certo e vermelha quando falhou (com o código de saída).
# A branch do git aparece em âmbar; o ponto depois dela indica alterações não commitadas.

__bc_cor() { printf '\\[\\e[38;2;%s;%s;%sm\\]' "$1" "$2" "$3"; }

__BC_FAISCA=$(__bc_cor 5 245 255)
__BC_OSSO=$(__bc_cor 244 241 234)
__BC_NEVOA=$(__bc_cor 154 152 168)
__BC_AMBAR=$(__bc_cor 255 178 46)
__BC_VIOLETA=$(__bc_cor 169 139 255)
__BC_ERRO=$(__bc_cor 255 77 94)
__BC_NEGRITO='\[\e[1m\]'
__BC_FIM='\[\e[0m\]'

__bc_git() {
    command -v git >/dev/null 2>&1 || return
    local branch
    branch=$(git symbolic-ref --short -q HEAD 2>/dev/null || git rev-parse --short HEAD 2>/dev/null) || return
    [[ -z $branch ]] && return
    local sujo=""
    # em /mnt/c o git é lento; lá só mostra a branch
    if [[ $PWD != /mnt/* ]] && [[ -n $(git status --porcelain --untracked-files=no 2>/dev/null | head -c1) ]]; then
        sujo=" ${__BC_AMBAR}●${__BC_FIM}"
    fi
    printf ' %sno%s %s%s%s%s' "$__BC_NEVOA" "$__BC_FIM" "$__BC_AMBAR" "$branch" "$__BC_FIM" "$sujo"
}

__bc_prompt() {
    local status=$?
    local faisca="${__BC_FAISCA}■${__BC_FIM}"
    local codigo=""
    if [[ $status -ne 0 ]]; then
        faisca="${__BC_ERRO}■${__BC_FIM}"
        codigo=" ${__BC_ERRO}✕ ${status}${__BC_FIM}"
    fi
    local titulo='\[\e]0;\w\a\]'
    PS1="${titulo}\n${faisca} ${__BC_NEGRITO}${__BC_OSSO}\u${__BC_FIM} ${__BC_NEVOA}em${__BC_FIM} ${__BC_VIOLETA}\w${__BC_FIM}$(__bc_git)${codigo}\n${__BC_FAISCA}›${__BC_FIM} "
    return $status
}

case ";${PROMPT_COMMAND};" in
    *";__bc_prompt;"*) ;;
    *) PROMPT_COMMAND="__bc_prompt${PROMPT_COMMAND:+;$PROMPT_COMMAND}" ;;
esac

# ls e grep com as cores da marca (diretórios violeta, executáveis ciano, links âmbar)
export LS_COLORS="di=38;2;169;139;255:ex=38;2;5;245;255:ln=38;2;255;178;46:fi=38;2;244;241;234:or=38;2;255;77;94"
export GREP_COLORS="mt=38;2;5;245;255;1"
