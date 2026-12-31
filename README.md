# commitreef

Turn your GitHub activity into a living aquarium for your README.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/nashs789/commitreef/output/aquarium-dark.svg">
  <img alt="nashs789's commit aquarium" src="https://raw.githubusercontent.com/nashs789/commitreef/output/aquarium-light.svg" width="100%">
</picture>

It is a single animated SVG, redrawn every few hours by a GitHub Action. No server, no JavaScript, no sign-up.

## How it works

**Guests: one fish for every active day in the last 14 days.** The more you contributed that day, the bigger the fish, from a neon tetra to a whale shark. The newest one arrives on a fishing line. Now and then a golden or glowing one turns up.

**Residents: your top three languages.** Each language has its own species.

| Language | Common (60%) | Uncommon (30%) | Rare (10%) |
|---|---|---|---|
| Java | Java rabbitfish | Banggai cardinalfish | Coffee seahorse |
| Python | Blue ribbon eel | Garden eel | Banded sea snake |
| JavaScript | Yellow tang | Yellow boxfish | Lemon shark |
| TypeScript | Blue damselfish | Blue triggerfish | Blue dragon |
| C | Nautilus | Horseshoe crab | Ammonite |
| C++ | Lionfish | Stonefish | Peacock mantis shrimp |
| Go | Neon goby | Shrimp goby | Mudskipper |
| Rust | Red crab | Spider crab | Blue lobster |

C#, Kotlin, Swift, Dart, Ruby, PHP, Shell and HTML/CSS have one species each. Any other language becomes a trevally in its GitHub color.

Which species you get, along with its coloring and size, is decided by your GitHub account ID. It differs from person to person but never changes on refresh, so there are no rerolls.

**Achievements**

| Your GitHub | In the tank |
|---|---|
| Stars received | Starfish, up to 5 |
| Followers | A school of sardines |
| Merged pull requests | A treasure chest, then an octopus guarding it, then gold |
| Reviews on other people's pull requests | Cleaner wrasses following the biggest fish |
| Closed issues | Pistol shrimp |
| Forks | Sea anemones |
| 10+ pull requests merged into other people's repositories | A passing dolphin |
| 100-day streak, 10-year-old account, or a 50-contribution day | A legendary visitor |

**Scenery.** Each coral hill is one year of contributions. Light mode shows the sea by day and dark mode by night. If you take a few days off, jellyfish drift in.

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
      - uses: nashs789/commitreef@main
      - name: Publish to output branch
        working-directory: dist
        env:
          GH_TOKEN: ${{ github.token }}
        run: |
          git init -q -b output
          git add aquarium-light.svg aquarium-dark.svg
          git -c user.name='github-actions[bot]' -c user.email='41898282+github-actions[bot]@users.noreply.github.com' commit -qm 'Update aquarium'
          git push -qf "https://x-access-token:${GH_TOKEN}@github.com/${GITHUB_REPOSITORY}.git" output
```

2. Open the **Actions** tab and run `aquarium` once.
3. Add this to your README, replacing `YOUR_NAME`:

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/YOUR_NAME/YOUR_NAME/output/aquarium-dark.svg">
  <img alt="My commit aquarium" src="https://raw.githubusercontent.com/YOUR_NAME/YOUR_NAME/output/aquarium-light.svg" width="100%">
</picture>
```

### Good to know

- The workflow overwrites the `output` branch on every run. If you already use a branch with that name, change it in both places.
- Private contributions count only if you show them on your GitHub profile. Languages and achievements use public data only.
- GitHub pauses scheduled workflows after 60 days without repository activity. You can turn them back on in the Actions tab.

### Inputs

| Input | Default | Description |
|---|---|---|
| `user` | Repository owner | GitHub username to draw |
| `token` | `github.token` | Token used to read public data |
| `output` | `dist` | Folder for the two SVG files |

## Development

Requires Node 24 or later. There are no runtime dependencies.

```sh
GITHUB_TOKEN=$(gh auth token) npm run generate -- USERNAME   # writes SVGs to dist/
GITHUB_TOKEN=$(gh auth token) npm start                      # preview at http://localhost:4310
npm test
```

The creatures are 3D models rendered ahead of time into sprite sheets. To redraw one, run `npm run render-fish -- KEY` (needs macOS Chrome and `cwebp`).

Design notes are in Korean: [plan](docs/PLAN.md), [species guide](docs/FISH.md).

## License

[MIT](LICENSE). Use it, change it, and share it freely.
