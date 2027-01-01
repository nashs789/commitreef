# commitreef

**English** · [한국어](README.ko.md)

Turn your GitHub activity into a living aquarium for your README.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/nashs789/commitreef/output/aquarium-dark.svg">
  <img alt="nashs789's commit aquarium" src="https://raw.githubusercontent.com/nashs789/commitreef/output/aquarium-light.svg" width="100%">
</picture>

It is a single animated SVG, redrawn every few hours by a GitHub Action. No server, no JavaScript, no sign-up.

## How it works

### Guests: one fish for every active day

Fish from the last 14 days swim in the tank. The more you contributed that day, the bigger the fish. The newest one arrives on a fishing line, and now and then a golden or glowing one turns up.

| 1–2 contributions | 3–5 | 6–9 | 10–19 | 20+ |
|:-:|:-:|:-:|:-:|:-:|
| <img src="docs/species/tetra.webp" width="120" alt="Neon tetra"><br>Neon tetra | <img src="docs/species/clown.webp" width="111" alt="Clownfish"><br>Clownfish | <img src="docs/species/angel.webp" width="50" alt="Angelfish"><br>Angelfish | <img src="docs/species/turtle.webp" width="86" alt="Hawksbill turtle"><br>Hawksbill turtle | <img src="docs/species/shark.webp" width="120" alt="Whale shark"><br>Whale shark |
| <img src="docs/species/anchovy.webp" width="120" alt="Anchovy"><br>Anchovy | <img src="docs/species/tang.webp" width="110" alt="Blue tang"><br>Blue tang | <img src="docs/species/puffer.webp" width="120" alt="Spotted puffer"><br>Spotted puffer | <img src="docs/species/manta.webp" width="104" alt="Manta ray"><br>Manta ray | <img src="docs/species/humpback.webp" width="105" alt="Humpback whale"><br>Humpback whale |

### Residents: your top three languages

Each language has its own species.

| Language | Common (60%) | Uncommon (30%) | Rare (10%) |
|:--|:-:|:-:|:-:|
| **Java** | <img src="docs/species/rabbit.webp" width="117" alt="Java rabbitfish"><br>Java rabbitfish | <img src="docs/species/banggai.webp" width="98" alt="Banggai cardinalfish"><br>Banggai cardinalfish | <img src="docs/species/seahorse.webp" width="52" alt="Coffee seahorse"><br>Coffee seahorse |
| **Python** | <img src="docs/species/eel.webp" width="120" alt="Blue ribbon eel"><br>Blue ribbon eel | <img src="docs/species/gardeneel.webp" width="45" alt="Garden eel"><br>Garden eel | <img src="docs/species/seasnake.webp" width="120" alt="Banded sea snake"><br>Banded sea snake |
| **JavaScript** | <img src="docs/species/yellowtang.webp" width="93" alt="Yellow tang"><br>Yellow tang | <img src="docs/species/boxfish.webp" width="120" alt="Yellow boxfish"><br>Yellow boxfish | <img src="docs/species/lemonshark.webp" width="120" alt="Lemon shark"><br>Lemon shark |
| **TypeScript** | <img src="docs/species/chromis.webp" width="120" alt="Blue damselfish"><br>Blue damselfish | <img src="docs/species/trigger.webp" width="110" alt="Blue triggerfish"><br>Blue triggerfish | <img src="docs/species/glaucus.webp" width="120" alt="Blue dragon"><br>Blue dragon |
| **C** | <img src="docs/species/nautilus.webp" width="102" alt="Nautilus"><br>Nautilus | <img src="docs/species/horseshoe.webp" width="120" alt="Horseshoe crab"><br>Horseshoe crab | <img src="docs/species/ammonite.webp" width="100" alt="Ammonite"><br>Ammonite |
| **C++** | <img src="docs/species/lionfish.webp" width="90" alt="Lionfish"><br>Lionfish | <img src="docs/species/stonefish.webp" width="120" alt="Stonefish"><br>Stonefish | <img src="docs/species/mantis.webp" width="120" alt="Peacock mantis shrimp"><br>Peacock mantis shrimp |
| **Go** | <img src="docs/species/goby.webp" width="120" alt="Neon goby"><br>Neon goby | <img src="docs/species/shrimpgoby.webp" width="120" alt="Shrimp goby"><br>Shrimp goby | <img src="docs/species/mudskipper.webp" width="120" alt="Mudskipper"><br>Mudskipper |
| **Rust** | <img src="docs/species/crab.webp" width="120" alt="Red crab"><br>Red crab | <img src="docs/species/spidercrab.webp" width="120" alt="Spider crab"><br>Spider crab | <img src="docs/species/lobster.webp" width="120" alt="Blue lobster"><br>Blue lobster |

These languages have one species each.

| C# | Kotlin | Swift | Dart |
|:-:|:-:|:-:|:-:|
| <img src="docs/species/sharpnose.webp" width="120" alt="Sharpnose puffer"><br>Sharpnose puffer | <img src="docs/species/mandarin.webp" width="115" alt="Mandarinfish"><br>Mandarinfish | <img src="docs/species/sailfish.webp" width="119" alt="Sailfish"><br>Sailfish | <img src="docs/species/firefish.webp" width="104" alt="Fire dartfish"><br>Fire dartfish |
| **Ruby** | **PHP** | **Shell** | **HTML/CSS** |
| <img src="docs/species/cardinal.webp" width="120" alt="Ruby cardinalfish"><br>Ruby cardinalfish | <img src="docs/species/elephantfish.webp" width="120" alt="Elephantfish"><br>Elephantfish | <img src="docs/species/hermit.webp" width="92" alt="Hermit crab"><br>Hermit crab | <img src="docs/species/butterfly.webp" width="95" alt="Butterflyfish"><br>Butterflyfish |

Any other language becomes a trevally in its GitHub color.

<img src="docs/species/trevally.webp" width="120" alt="Trevally">

Which species you get, along with its coloring and size, is decided by your GitHub account ID. It differs from person to person but never changes on refresh, so there are no rerolls.

### Achievements

| Your GitHub |  | In the tank |
|:--|:-:|:--|
| Stars received | <img src="docs/species/starfish.webp" width="94" alt="Starfish, up to 5"> | Starfish, up to 5 |
| Followers | <img src="docs/species/sardine.webp" width="120" alt="A school of sardines"> | A school of sardines |
| Merged pull requests | <img src="docs/species/chest-2.webp" width="67" alt="A treasure chest that opens at 100"> | A treasure chest that opens at 100 |
| 10+ merged pull requests | <img src="docs/species/octopus.webp" width="105" alt="An octopus guarding the chest"> | An octopus guarding the chest |
| Reviews on other people's pull requests | <img src="docs/species/wrasse.webp" width="120" alt="Cleaner wrasses following the biggest fish"> | Cleaner wrasses following the biggest fish |
| 10+ closed issues | <img src="docs/species/shrimp.webp" width="120" alt="Pistol shrimp"> | Pistol shrimp |
| Forks | <img src="docs/species/coral-anem-0.webp" width="97" alt="Sea anemones"> | Sea anemones |
| 10+ pull requests merged into other people's repositories | <img src="docs/species/dolphin.webp" width="120" alt="A passing dolphin"> | A passing dolphin |
| A day with 50+ contributions | <img src="docs/species/greatwhite.webp" width="120" alt="Legend: great white shark"> | **Legend:** great white shark |
| Account 10+ years old | <img src="docs/species/coelacanth.webp" width="118" alt="Legend: coelacanth"> | **Legend:** coelacanth |
| Current streak of 100+ days | <img src="docs/species/oarfish.webp" width="120" alt="Legend: oarfish"> | **Legend:** oarfish |

Only one legend visits at a time. If you qualify for several, you get the one lowest in this table.

### Scenery

Each coral hill is one year of contributions. Light mode shows the sea by day and dark mode by night. If you take a few days off, jellyfish drift in.

## Add it to your README

1. In your profile repository (`YOUR_NAME/YOUR_NAME`), create `.github/workflows/aquarium.yml`:

```yaml
name: aquarium
on:
  schedule:
    - cron: '17 */6 * * *'
  workflow_dispatch:
permissions:
  contents: write
jobs:
  draw:
    runs-on: ubuntu-latest
    steps:
      - uses: nashs789/commitreef@v1
        with:
          branch: aquarium
```

2. Open the **Actions** tab and run `aquarium` once.
3. Add this to your README, replacing `YOUR_NAME`:

```html
<a href="https://github.com/nashs789/commitreef">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/YOUR_NAME/YOUR_NAME/aquarium/aquarium-dark.svg">
    <img alt="My commit aquarium" src="https://raw.githubusercontent.com/YOUR_NAME/YOUR_NAME/aquarium/aquarium-light.svg" width="100%">
  </picture>
</a>
```

Clicking the image opens this project, so visitors can make their own. Remove the `<a>` tag if you don't want the link.

### Show your stats above the tank

Add `panels` to hang an information sign above the tank. Without it you get the tank only.

```yaml
      - uses: nashs789/commitreef@v1
        with:
          branch: aquarium
          panels: languages, history, streak, numbers
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/nashs789/commitreef/panels/aquarium-dark.svg">
  <img alt="nashs789's commit aquarium with an information sign" src="https://raw.githubusercontent.com/nashs789/commitreef/panels/aquarium-light.svg" width="100%">
</picture>

Pick any of these. They appear in the order you list them.

| Panel | Shows |
|---|---|
| `languages` | Your top six languages with their fish, and a bar of all languages. Six species live in the tank instead of three |
| `history` | Your weekly contributions over the last year as a tide chart |
| `streak` | Your current streak |
| `numbers` | Followers, merged pull requests, reviews and stars |

### Use the numbers on your own site

Add `stats: true` to publish `stats.json` next to the images. Your site can read it without a GitHub token.

```yaml
      - uses: nashs789/commitreef@v1
        with:
          branch: aquarium
          stats: true
```

```
https://raw.githubusercontent.com/YOUR_NAME/YOUR_NAME/aquarium/stats.json
```

| Field | Meaning |
|---|---|
| `login` | GitHub username |
| `generatedAt` | When the numbers were read, in UTC |
| `days` | Contributions per day over the last year, oldest first: `{ "date": "2026-12-31", "count": 3 }` |
| `total` | Contributions over the last year |
| `mergedPrs` | Merged pull requests in public repositories |
| `longestStreak` | Longest run of days with contributions |
| `followers` | Followers |

### Good to know

- The images live on their own `aquarium` branch, which is replaced on every run. The action stops instead of overwriting your default branch or a branch that holds other files.
- Private contributions count only if you show them on your GitHub profile. Languages and achievements use public data only.
- GitHub pauses scheduled workflows after 60 days without repository activity. You can turn them back on in the Actions tab.

### Inputs

| Input | Default | Description |
|---|---|---|
| `user` | Repository owner | GitHub username to draw |
| `panels` | Empty | Information to show above the tank: `languages`, `history`, `streak`, `numbers` |
| `credit` | `true` | Shows a small "Made with commitreef" at the bottom. Set it to `false` to hide it |
| `stats` | `false` | Also publishes `stats.json` with the numbers. Set it to `true` to turn it on |
| `token` | `github.token` | Token used to read public data and publish the branch |
| `output` | `dist` | Folder for the files |
| `branch` | Empty | Branch to publish the files to. Leave it empty to only write the files |

## Development

Requires Node 24 or later. There are no runtime dependencies.

```sh
GITHUB_TOKEN=$(gh auth token) npm run generate -- USERNAME   # writes SVGs to dist/
GITHUB_TOKEN=$(gh auth token) npm start                      # preview at http://localhost:4310
npm test
```

The creatures are 3D models rendered ahead of time into sprite sheets. To redraw one, run `npm run render-fish -- KEY` (needs macOS Chrome and `cwebp`). Then run `npm run species-images` to refresh the pictures on this page.

Design notes are in Korean: [plan](docs/PLAN.md), [species guide](docs/FISH.md).

## License

[MIT](LICENSE). Use it, change it, and share it freely.
