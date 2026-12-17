# alexkidd_sprite

Estudos de sprites e de jogo em HTML5.

- `index.html` — teste de sprite (caminhada com A e D).
- `battle.html` — protótipo de duelo de pedra, papel e tesoura em Canvas 2D (jogo original).

## Rodar o duelo

```bash
python3 -m http.server 8000   # depois abra http://localhost:8000/battle.html
node --test tests/rules.test.js
```

Controles: `←` `→` escolhem a mão, `Enter`/`Espaço` ou toque confirmam; no celular use os botões `‹ ›` ou toque no balão.
Detalhes em `docs/superpowers/specs/2026-12-17-janken-canvas-design.md`.
