# Jade Table · 翠玉牌桌

Jade Table is a single-player Guangdong Mahjong game. Play against three computer opponents, choose from six playing styles, and learn the house rules in English, Traditional Chinese (繁體中文), or Simplified Chinese (简体中文).

[Play Jade Table online](https://vkcrystalgem.github.io/JadeTable/)

## Run locally

Clone the repository and serve it with Python 3.

```sh
git clone https://github.com/vkcrystalgem/JadeTable.git
cd JadeTable
python3 -m http.server 8000 --bind 127.0.0.1
```

Open the game in a modern browser. The app runs entirely in the browser with no package installation or build step. [Play locally](http://127.0.0.1:8000/)

## Play a hand

1. Use **Change** in the **Opponents** panel to choose three characters, or select **Shuffle** for a random lineup.
2. On your turn, select a tile and press **Discard**, or select the same tile again. When you can claim a tile, the table offers the available actions, such as **Chow**, **Pung**, **Kong**, **Win**, or **Pass**.
3. After a hand ends, review the fan and points breakdown. Select **Next hand** to carry the scores forward.

Use **Hint** for a suggested discard or claim, and **Sort hand** to arrange your tiles. Under **Opponent tiles**, **Hidden** conceals their hands, **Partial** reveals up to five tiles per opponent, and **Full** reveals every tile. The language selector, opponent lineup, tile visibility, sound, and minimum fan preferences are saved in your browser.

## Rules and scoring

- Jade Table uses a 136-tile Cantonese house ruleset. A complete hand is four sets and a pair, or seven distinct concealed pairs.
- A win takes priority over a pung or kong. A pung or kong takes priority over a chow. Ties go to the first eligible player in turn order.
- Chicken hands may win at 0 fan by default. Turn off **Allow chicken hands** in **Settings** to require at least 1 fan for all players. Self-draw earns 1 fan.
- Add the qualifying fan, capped at 8. The base payment is `2^fan`. For a self-draw, each opponent pays the base. For a win on a discard, the discarder pays three times the base.

The **Rules & scoring** page explains the complete rules, payment examples, and ten illustrated winning hands. [Open the local rules](http://127.0.0.1:8000/#rules)

## Publish a release

The **Publish Jade Table to GitHub Pages** workflow copies the published release's game files into `JadeTable/` on the `master` branch of `vkcrystalgem/vkcrystalgem.github.io`.

1. Create a fine-grained GitHub personal access token with access to `vkcrystalgem/vkcrystalgem.github.io` and **Contents** set to **Read and write**. [Create a fine-grained token](https://github.com/settings/personal-access-tokens/new)
2. Save the token as the `PAGES_DEPLOY_TOKEN` repository secret in **JadeTable → Settings → Secrets and variables → Actions**. [Manage Jade Table Actions secrets](https://github.com/vkcrystalgem/JadeTable/settings/secrets/actions)
3. Publish a GitHub release to deploy its tagged commit. To deploy on demand, run the workflow manually from the **Actions** tab. [Open the deployment workflow](https://github.com/vkcrystalgem/JadeTable/actions/workflows/publish-pages.yml)

## Project files

| File | Purpose |
| --- | --- |
| `index.html`, `style.css` | Layout and visual styles |
| `app.js`, `game-ui.js` | Navigation, local preferences, and table interactions |
| `engine.js` | Turns, opponents, hints, win eligibility, and scoring |
| `locale.js`, `winning-examples.js` | Interface translations, rules, and illustrated hand data |
| `tiles.js`, `tiles.css` | Tile faces and rendering styles |
| `assets/` | Opponent portraits, favicon, and bundled fonts with their license notices |
