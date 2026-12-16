"""Converte as fontes da marca (arquivos .woff2, como os do @fontsource) para TTF, que o Windows instala.

    python3 -m venv /tmp/venv && /tmp/venv/bin/pip install fonttools brotli
    /tmp/venv/bin/python windows/temas/bytecode/ferramentas/fontes.py <pasta com os .woff2>

Corrige de quebra o nome da Space Grotesk: o .woff2 de origem chama a família de "Space Grotesk Light",
e assim o Windows não a acharia por "Space Grotesk".
"""

import pathlib
import shutil
import sys

from fontTools.ttLib import TTFont

ORIGEM = pathlib.Path(sys.argv[1]).expanduser()
DESTINO = pathlib.Path(__file__).resolve().parent.parent / "fontes"
DESTINO.mkdir(exist_ok=True)

TROCAS = [
    ("Space Grotesk Light Light", "Space Grotesk Light"),
    ("Space Grotesk Light", "Space Grotesk"),
    ("SpaceGroteskLight-", "SpaceGrotesk-"),
]

for woff in sorted(ORIGEM.glob("*.woff2")):
    fonte = TTFont(woff)
    fonte.flavor = None
    for registro in fonte["name"].names:
        texto = registro.toUnicode()
        novo = texto
        for velho, certo in TROCAS:
            if velho in novo:
                novo = novo.replace(velho, certo)
                break
        if novo != texto:
            registro.string = novo
    saida = DESTINO / f"{woff.stem}.ttf"
    fonte.save(saida)
    print(saida.name, "|", fonte["name"].getDebugName(1), "|", fonte["name"].getDebugName(2))

for licenca in ORIGEM.glob("LICENSE-*"):
    shutil.copy(licenca, DESTINO / licenca.name)
