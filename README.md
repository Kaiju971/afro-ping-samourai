# Afro Ping Samouraï

Jeu d'aventure 2.5D — React + TypeScript + Three.js (Vite).
13 niveaux, un boss par niveau, sabres sacrés évolutifs, mode Extra (cadeaux & récompenses).

## Lancer

    npm install
    npm run dev

## Tes musiques -> public/audio/

Les noms de fichiers se règlent dans `src/game/music.ts` (écris-y les noms exacts de tes mp3).
Par défaut, le jeu cherche :
| Niveau | Aventure | Boss |
|---|---|---|
| 1 | level01_adventure.mp3 | level01_boss.mp3 |
| 2 (mystérieuse) | level02_adventure.mp3 | level02_boss.mp3 |
| 3 (desert land) | level03_adventure.mp3 | level03_boss.mp3 |
| 4 (grotte de Papagun) | level04_adventure.mp3 | level04_boss.mp3 |
| 5 (pluie acide) | level05_adventure.mp3 | level05_boss.mp3 |
| 6 (cimetière) | level06_adventure.mp3 | level06_boss.mp3 |
| 7 (rêves) | level07_adventure.mp3 | level07_boss.mp3 |
| 8 (bouddhiste) | level08_adventure_1.mp3 (niveau 1) · level08_adventure_2.mp3 (porte secrète) | level08_boss.mp3 |
| 9 (Jéricho) | level09_adventure.mp3 | level09_boss.mp3 |
| 10 (western) | level10_adventure.mp3 | level10_boss.mp3 |
| 11 (lieu culte) | level11_adventure.mp3 | level11_boss.mp3 |
| 12 (reggaeton) | level12_adventure.mp3 | level12_boss.mp3 |
| 13 (halloween) | level13_adventure.mp3 | level13_boss.mp3 |
| Mode Extra | extra_mode.mp3 | — |
| Menus | menu.mp3 | — |
| Rejouer ici (continue) | retry.mp3 | — |
| Game over (retour au début) | gameover.mp3 | — |

## Architecture

    src/App.tsx            écrans + sauvegarde (localStorage)
    src/GameScene.tsx      monte le jeu, HUD, écran de fin
    src/ui/Menus.tsx       menu, niveaux, forge, mode extra
    src/game/
      levels.ts            LES 13 NIVEAUX : décor, musiques, boss  <- à éditer en premier
      swords.ts            sabres sacrés, stats, coûts d'amélioration
      save.ts              sauvegarde, coiffures afro (cadeaux)
      Boss.ts              les 13 boss (patterns d'attaque)
      Player.ts            actions, vie, animation, ressort d'afro
      Enemies.ts           soldats (patrouille / poursuite)
      Projectiles.ts       tirs ennemis + renvoi par la parade
      Pickups.ts           kobans et cadeaux
      world.ts             décors (12 ambiances) + particules
      Game.ts              boucle, stages, arène de boss, mode extra
      config.ts            réglages de physique

## Ajouter / modifier

- Un niveau : ajoute une ligne `L(...)` dans levels.ts.
- Un sabre : ajoute une entrée dans swords.ts (+ son effet dans Game.strike si spécial).
- Un boss : ajoute son type dans Boss.ts (PATTERNS) et le mesh dans buildBoss.

## Fonds peints (parallaxe)

Dépose tes illustrations dans `public/backgrounds/` (voir le LISEZ-MOI.txt du dossier) :

- Menu : `menu_bg`, `menu_mid`, `menu_fg`
- Niveaux : `level01_bg`, `level01_mid`, `level01_fg` ... `level13_*` (niveau 8, 2e partie : `level08_s2_*`)
- Mode extra : `extra_bg`, `extra_mid`, `extra_fg`
  Sans image, le décor 3D de secours reste affiché. Pour tester : copie le contenu de `exemples-fonds/`.
  Code : `src/game/backdrop.ts` (couches + brume, feuilles, rayons de lumière animés).
