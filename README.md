<div align="center">

# ✦ Lia Adventure

**Um jogo pixel 2D em HTML: colete os 12 cristais ao entardecer e desvie das gosmas.**

![Cena do jogo: Lia numa plataforma de grama, cristais azuis, gosmas verdes, lua e céu de entardecer](assets/screenshot.svg)

</div>

A Lia explora uma clareira ao entardecer em busca de cristais mágicos.
Pule entre plataformas, colete os **12 cristais** e desvie das gosmas
que patrulham o caminho. Você tem **3 vidas**; cada cristal vale 100
pontos e terminar com vidas sobrando rende bônus.

> A personagem, os sprites e o código são **originais**, criados para
> este repositório: cada sprite é desenhado por uma grade de texto
> dentro do próprio `game.js`, sem imagens de terceiros.

## Como jogar

| Ação | Teclado | Tela |
|---|---|---|
| Andar | Setas ← → ou A/D | Botões ◀ ▶ |
| Pular | Espaço, W ou ↑ | Botão ⤒ Pular |
| Pausar | P | — |
| Reiniciar | R | Botão ↻ Reiniciar |

Encostar numa gosma custa uma vida e deixa a Lia invulnerável por um
instante (ela pisca). O recorde fica salvo só no seu navegador
(`localStorage`), sem conta e sem telemetria.

## Como rodar

Não precisa instalar nada. Clone e abra o `index.html`, ou sirva a pasta:

```bash
git clone https://github.com/allyxzs/lia-adventure.git
cd lia-adventure
python3 -m http.server 8000
# abra http://localhost:8000
```

Também funciona publicado no GitHub Pages (branch `main`, pasta raiz),
depois de ativar em Settings → Pages.

## Testes

A lógica do jogo (movimento, pulo, coleta, dano, vitória/derrota) é
separada da renderização e testada em Node, sem navegador:

```bash
node --test tests/*.test.mjs
```

## Estrutura

```text
index.html          página e HUD
styles.css          visual da página
game.js             lógica pura + renderização em canvas + sprites
assets/             screenshot em SVG gerado a partir dos sprites
tests/              testes de lógica e smoke (node --test)
```

## Limites honestos

- Um único cenário fixo de 480×320, sem fases nem chefões.
- A captura acima é um SVG montado a partir dos mesmos sprites e
  plataformas do jogo (arquivos binários de imagem não entram neste
  repositório); a cena real tem animação, som e HUD ao vivo.
- O som usa WebAudio e só começa depois da primeira interação, como
  exigem os navegadores.

## Licença

[MIT](LICENSE) © 2026 Allyson Santos
