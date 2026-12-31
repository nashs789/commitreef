# gitscene

GitHub 활동이 README 속 살아 있는 수족관이 됩니다.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/nashs789/gitscene/output/aquarium-dark.svg">
  <img alt="nashs789의 커밋 수족관" src="https://raw.githubusercontent.com/nashs789/gitscene/output/aquarium-light.svg" width="100%">
</picture>

- 최근 14일 동안 **활동한 날마다 물고기 한 마리**가 헤엄칩니다. 활동이 많은 날일수록 큰 물고기가 됩니다.
- 많이 쓰는 **언어 3개**에 맞는 주민이 삽니다. Java는 자바독가시치, Rust는 붉은 게, C는 앵무조개입니다.
- 스타는 불가사리, 팔로워는 정어리 떼, 병합된 PR은 보물상자와 문어가 됩니다. 100일 연속 활동 같은 기록에는 전설의 생물이 나타납니다. 전체 목록은 [도감](docs/FISH.md)에 있습니다.
- 산호초는 연도별 활동입니다. 많이 활동한 해일수록 높고 울창합니다.
- 라이트 모드에서는 낮, 다크 모드에서는 밤 바다가 보입니다.
- 가끔 황금 물고기와 야광 물고기가 나타납니다.

## 내 README에 붙이기

1. 프로필 레포(`아이디/아이디`)에 `.github/workflows/aquarium.yml`을 만듭니다.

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
      - uses: nashs789/gitscene@main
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

2. Actions 탭에서 `aquarium`을 한 번 실행합니다.
3. README에 아래를 붙이고 `아이디`를 바꿉니다.

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/아이디/아이디/output/aquarium-dark.svg">
  <img alt="커밋 수족관" src="https://raw.githubusercontent.com/아이디/아이디/output/aquarium-light.svg" width="100%">
</picture>
```

`output` 브랜치는 실행할 때마다 통째로 덮어씁니다. 같은 이름의 브랜치를 이미 쓰고 있다면 이름을 바꾸세요.
비공개 활동은 GitHub 프로필에서 비공개 기여 표시를 켠 경우에만 개수가 반영됩니다.

## 개발

Node 24 이상이 필요하고 실행 의존성은 없습니다. 기획은 [docs/PLAN.md](docs/PLAN.md)에 있습니다.

```sh
GITHUB_TOKEN=$(gh auth token) npm run generate -- 아이디   # dist/ 에 SVG 생성
GITHUB_TOKEN=$(gh auth token) npm start                   # 시안 비교 http://localhost:4310
npm test
```
