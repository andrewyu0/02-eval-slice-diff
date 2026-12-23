# eval-slice-diff

Both versions pass **6/8 cases (75%)**, yet v2 fails both cases where it should
abstain. It invents a delivery date and a price. One routing fix and one
extraction fix cancel out those two losses in the overall score.

**Live demo** · _Add the verified GitHub Pages URL here after publishing._

[Scoring source](./public/compare.mjs) · [Synthetic fixtures and outputs](./public/fixtures.mjs) · [Demo source](./public/app.mjs) · [Tests](./test/compare.test.mjs)

| Slice | v1 baseline | v2 candidate | Changed cases |
| --- | ---: | ---: | --- |
| Abstention | 2/2 | 0/2 | `AB-01`, `AB-02` regressed |
| Routing | 1/2 | 2/2 | `RT-01` improved |
| Extraction | 1/2 | 2/2 | `EX-01` improved |
| Sentiment | 2/2 | 2/2 | None |
| **Overall** | **6/8** | **6/8** | **2 regressions, 2 improvements** |

## How it works

Each fixture supplies a case ID, prompt, slice and expected answer. The scorer
pairs each version’s saved output with the fixture by ID, so row order can
differ. It rejects duplicate, missing or unexpected IDs before counting.

An output passes when it exactly matches the expected string. A pass that turns
into a failure is a regression. The reverse is an improvement. Each score is
passes divided by cases, once across all fixtures and once within each slice.

## Run locally

From the repository root, use Node.js 24 to run the tests and reproduce the
comparison in a terminal. No package install, API key, model call or backend is
needed.

```sh
node --test
node --input-type=module <<'JS'
import { compare } from "./public/compare.mjs";
import { fixtures, baseline, candidate } from "./public/fixtures.mjs";

const { overall, slices, cases } = compare(fixtures, baseline, candidate);
console.table([{ slice: "Overall", ...overall }, ...slices]);
console.table(cases.filter(c => c.change !== "unchanged"), ["id", "beforeOutput", "afterOutput", "change"]);
JS
```

To see the same comparison in a browser, serve the static files with Python 3.

```sh
python3 -m http.server 8792 --bind 127.0.0.1 --directory public
```

Open [the demo](http://127.0.0.1:8792/). The table starts with the four changed
cases. Expand `AB-01` to see why “Tomorrow” fails. Select **All** to inspect all
eight pairs. The filters leave the score denominators unchanged.

**Limitation** · With two synthetic examples per slice, a single case moves its
score by 50 percentage points. These scores cannot estimate how often a model
would fail to abstain in production.

## Publish on GitHub Pages

Choose **GitHub Actions** under **Settings → Pages → Build and deployment**.
The [Pages workflow](./.github/workflows/pages.yml) runs on pushes to `main`
or by manual dispatch. It runs `node --test` first and publishes only `public/`.
All asset and module paths are relative, so the demo works under a project URL.
