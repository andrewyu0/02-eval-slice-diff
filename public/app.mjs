import { compare } from "./compare.mjs";
import { fixtures, baseline, candidate } from "./fixtures.mjs";

const report = compare(fixtures, baseline, candidate);
const { overall, slices, cases } = report;
const byId = (id) => document.getElementById(id);
const filter = byId("slice");
const changed = byId("changed");
const all = byId("all");

function text(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function icon(path) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
}

const changes = {
  regression: { label: "Regression", arrow: icon("M5 5l14 14M8 19h11V8") },
  improvement: { label: "Improvement", arrow: icon("M5 19 19 5M8 5h11v11") },
  unchanged: { label: "Unchanged", arrow: icon("M4 12h16") },
};

function badge(change, label = changes[change].label) {
  return `<span class="badge ${change}">${changes[change].arrow}${label}</span>`;
}

function delta({ before, after, total }) {
  const points = Math.round(100 * (after - before) / total);
  if (points < 0) return badge("regression", `−${-points} pp`);
  if (points > 0) return badge("improvement", `+${points} pp`);
  return badge("unchanged", "0 pp");
}

function ring(count, version, name) {
  const percent = Math.round(100 * count / overall.total);
  return `
    <div class="ring" style="--score: ${percent}%">
      <strong>${percent}%</strong>
      <span>${count}/${overall.total}</span>
    </div>
    <div class="version"><span class="key ${version}">${version}</span> ${name}</div>`;
}

function bar(version, count, total) {
  return `
    <div class="bar ${version}">
      <div class="track"><div style="width: ${100 * count / total}%"></div></div>
      <span><span class="sr-only">${version} </span>${count}/${total}</span>
    </div>`;
}

function renderSummary() {
  const abstention = slices.find(({ slice }) => slice === "Abstention");
  byId("sample").textContent = `${overall.total} synthetic cases  ·  ${slices.length} slices`;
  byId("finding").innerHTML = `Gains in routing and extraction mask a drop in abstention
    from <strong>${abstention.before}/${abstention.total}</strong> to <strong>${abstention.after}/${abstention.total}</strong>.`;
  byId("overall-delta").innerHTML = delta(overall);
  byId("baseline").innerHTML = ring(overall.before, "v1", "Baseline");
  byId("candidate").innerHTML = ring(overall.after, "v2", "Candidate");
  byId("bars").innerHTML = slices.map((score) => `
    <div class="slice">
      <span>${text(score.slice)}</span>
      <div>${bar("v1", score.before, score.total)}${bar("v2", score.after, score.total)}</div>
      ${delta(score)}
    </div>`).join("");
}

function output(value, pass) {
  const mark = pass ? icon("M5 12l4 4L19 6") : icon("M6 6l12 12M6 18 18 6");
  return `<span class="result ${pass ? "improvement" : "regression"}">
    ${mark}<span class="sr-only">${pass ? "Pass" : "Fail"}</span>
  </span><code>${text(value)}</code>`;
}

function row(item, index) {
  return `
    <tr class="case">
      <th scope="row">
        <button aria-expanded="false" aria-controls="prompt-${index}">
          ${icon("m9 6 6 6-6 6")}${text(item.id)}
        </button>
      </th>
      <td class="category">${text(item.slice)}</td>
      <td data-label="Expected"><code>${text(item.expected)}</code></td>
      <td data-label="v1 output">${output(item.beforeOutput, item.beforePass)}</td>
      <td data-label="v2 output">${output(item.afterOutput, item.afterPass)}</td>
      <td class="change">${badge(item.change)}</td>
    </tr>
    <tr class="prompt" id="prompt-${index}" hidden>
      <td colspan="6"><strong>Prompt</strong> ${text(item.prompt)}</td>
    </tr>`;
}

function renderCases(onlyChanged) {
  const matching = cases.filter((item) => !filter.value || item.slice === filter.value);
  const different = matching.filter((item) => item.change !== "unchanged");
  const visible = onlyChanged ? different : matching;
  changed.setAttribute("aria-pressed", onlyChanged);
  all.setAttribute("aria-pressed", !onlyChanged);
  changed.querySelector("span").textContent = different.length;
  all.querySelector("span").textContent = matching.length;
  byId("rows").innerHTML = visible.map(row).join("");
  byId("empty").hidden = visible.length > 0;
  byId("status").textContent = `Showing ${visible.length} of ${matching.length} cases in ${filter.value || "all slices"}.`;
}

renderSummary();
for (const { slice } of slices) filter.add(new Option(slice, slice));
renderCases(true);

changed.onclick = () => renderCases(true);
all.onclick = () => renderCases(false);
filter.onchange = () => renderCases(changed.getAttribute("aria-pressed") === "true");
byId("empty").querySelector("button").onclick = () => {
  renderCases(false);
  all.focus();
};
byId("rows").onclick = (event) => {
  const button = event.target.closest(".case")?.querySelector("button");
  if (!button || window.getSelection().toString()) return;
  const prompt = byId(button.getAttribute("aria-controls"));
  prompt.hidden = !prompt.hidden;
  button.setAttribute("aria-expanded", !prompt.hidden);
};

byId("help").onclick = () => byId("method").closest("dialog").showModal();
byId("export").onclick = () => {
  const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "eval-slice-diff.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
