# Batalha de Jankenpo em Canvas (protótipo de estudo)

Data: 2026-12-17 · Branch: `claude/janken-battle` (base) → `claude/janken-canvas` (esta abordagem)

## Intenção
Protótipo para estudar como se faz um jogo em HTML5: uma batalha de Jankenpo
(pedra/tesoura/papel) com sprites, música, efeitos, texto em fonte de sprites e
máquina de estados. Não é o jogo completo e não pretende virar um.

## Objetivos
- Uma batalha jogável, melhor de 3, em Canvas 2D com JavaScript puro e sem build.
- Código legível e separado por responsabilidade, bom para ler e estudar.
- Funciona com setas do teclado e com toque no celular.
- Regras testáveis sem navegador (lógica pura, separada do desenho).

## Não objetivos / anti-objetivos
- Não é o jogo completo, nem fases além da sequência de adversários descrita.
- Não é cópia de nenhum jogo existente: nome, personagens, arte, música, efeitos e fonte são originais, feitos em código. Os arquivos enviados pelo usuário (sprites e áudios de outro jogo) não entram neste jogo.
- Não mexer no `index.html` atual (demo de caminhada).
- Não adicionar dependências externas.

## Abordagens consideradas
1. **Canvas 2D, JavaScript puro (escolhida).** Mais próxima de um jogo HTML5 real; mostra loop, sprites, entrada e áudio.
2. DOM + CSS (como o `index.html`): mais fácil, mas pixel art, texto em fonte de sprites e animações encadeadas ficam desajeitados. Fica para uma branch futura (`claude/janken-dom`), se o usuário quiser.
3. Phaser: esconde o que se quer aprender e traz dependência. Idem, branch futura (`claude/janken-phaser`).

## Regras
- Sete encontros em sequência. Cada um é uma batalha melhor de 3 (quem fizer 2 vitórias primeiro ganha).
- O adversário não sorteia: segue um roteiro fixo por encontro (rodadas 1 e 2). Na rodada 3, repete a jogada da rodada 1 (decisão do usuário).
- Roteiro (jogada do adversário, rodadas 1 e 2): enc.1 Tesoura, Papel · enc.2 Papel, Pedra · enc.3 Tesoura, Papel · enc.4 Pedra, Pedra · enc.5 Tesoura, Tesoura · enc.6 Tesoura, Papel · enc.7 Pedra, Pedra.
- O jogador só vence a rodada se jogar a mão que vence a do adversário. Empate = derrota. Não escolher = derrota.
- Vencer a batalha avança ao próximo encontro. Perder a batalha leva ao game over e, ao continuar, repete o mesmo encontro.
- Vencer o 7º encontro mostra uma tela final simples.

## Fluxo de uma rodada
1. A música (Janken.mp3, 10,08 s) toca e define o tempo de escolha.
2. Durante a música, o jogador percorre pedra → tesoura → papel com `←` `→` (teclado) ou com os botões `◀ ▶` / toque no balão (celular).
3. Nos últimos 1,54 s (a partir de ~8,54 s) toca `14.wav`; os dois personagens balançam a mão. A escolha continua editável até o fim da música, mas não é mostrada nesse trecho.
4. No fim da música as mãos são reveladas e o resultado é aplicado ao placar.
5. Fim da batalha: vitória → próximo encontro. Derrota → o personagem vira pedra (cinza por filtro de canvas), toca `35.wav`; ao terminar, tela preta com "GAME OVER" na fonte enviada e toca `Game Over.mp3`; toque ou tecla repete o encontro.

## Cena
Resolução interna 256×192, ampliada em múltiplos inteiros (imagem nítida, `image-rendering: pixelated`), ajustada à largura do celular. Fundo original: céu azul, nuvens e chão de pedra, desenhados com retângulos. Alex à esquerda, adversário à direita, balões de pensamento com as mãos, placar com 2 marcadores por lado.

## Arquivos
- `battle.html` — página e canvas. Precisa de servidor local (`python3 -m http.server`), por causa de módulos ES e do carregamento de áudio.
- `js/rules.js` — lógica pura (resultado da rodada, placar, roteiro). Testada com `node --test`.
- `js/game.js` — máquina de estados e relógio da rodada. `js/render.js` — desenho e arte em código. `js/input.js` — teclado e toque. `js/audio.js` — música e efeitos sintetizados (Web Audio). `js/font.js` — fonte 5×5 própria. `js/main.js` — inicialização e loop.
- Sem arquivos de imagem ou áudio: tudo é gerado em código.

## Decisões minhas (a conferir)
- Relógio da rodada vem do `AudioContext.currentTime`, para a animação e a revelação ficarem em sincronia com a música.
- Ao entrar em game over, vencer ou perder rodadas não muda o som: só a batalha perdida usa `35.wav`.
- Música e efeitos têm as durações combinadas (10 s, 1,5 s, 2,5 s, 2,4 s), mas são sons sintetizados originais.
- Texto da tela final e do início ("toque para iniciar") em inglês curto, usando só os caracteres que a fonte enviada tem.

## Aberto para o construtor
Nada pendente. Os adversários têm nomes próprios (PEBBLE, SNIP, LEAFY, BOULDER, SNAPPER, FLUTTER, BIG BOSS); o roteiro de jogadas é o definido pelo usuário.
