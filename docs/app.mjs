import { docs, lookup, check, matchesHeader } from "./specs.mjs";
const el = (id) => document.getElementById(id);
function node(tag, text) {
  const n = document.createElement(tag);
  n.textContent = text;
  return n;
}
function button(title, fn) {
  const n = node("button", title);
  n.type = "button";
  n.onclick = fn;
  return n;
}
const images = docs.filter((d) => d.type === "image");
let uploads = [],
  generation = 0;
for (const doc of docs) {
  const entry = node("details", "");
  entry.id = doc.id;
  entry.append(
    node("summary", doc.id + " · " + doc.title),
    node("small", doc.section),
    node("p", doc.answer),
    node("p", doc.note),
  );
  el("entries").append(entry);
}
for (const spec of images)
  el("placement").add(new Option(spec.name + " · " + spec.size, spec.id));
function source(doc) {
  const a = node("a", "Source " + doc.id + " · " + doc.section + " ↘");
  a.href = "#" + doc.id;
  a.onclick = () => {
    el(doc.id).open = true;
  };
  return a;
}
function run() {
  const results = el("results");
  results.replaceChildren();
  const matches = lookup(el("query").value);
  if (!matches.length) {
    results.append(
      node("h3", "No supported answer"),
      node(
        "p",
        "Try one size and format, or a single workflow topic. For anything outside this fictional handbook, ask the publisher.",
      ),
    );
    return;
  }
  for (const d of matches) {
    const card = node("article", "");
    card.append(
      node("small", d.title),
      node("h3", d.answer),
      node("p", d.note),
      source(d),
    );
    if (d.size)
      card.append(
        button(
          d.type === "html" ? "Check fallback image →" : "Use this placement →",
          () => {
            el("placement").value = images.find((s) => s.size === d.size).id;
            render();
            el("placement").focus();
          },
        ),
      );
    results.append(card);
  }
}
for (const [title, q] of [
  ["300×250 image", "300x250 image"],
  ["HTML5 limit", "300x600 HTML5 file limit"],
  ["Go-live checks", "Go-live checklist"],
  ["Underpacing", "Campaign behind pace"],
  ["Creative naming", "Creative naming"],
]) {
  el("examples").append(
    button(title, () => {
      el("query").value = q;
      run();
    }),
  );
}
el("form").onsubmit = (e) => {
  e.preventDefault();
  run();
};
function render() {
  const spec = images.find((d) => d.id === el("placement").value);
  el("spec").replaceChildren(spec.answer + " ", source(spec));
  const list = el("checks");
  list.replaceChildren();
  el("clear").hidden = !uploads.length;
  for (const file of uploads) {
    const issues = check(spec, file);
    const row = node("div", "");
    row.className = issues.length ? "fail" : "pass";
    row.append(
      node("strong", file.name),
      node(
        "div",
        (file.width ? file.width + "×" + file.height + " px · " : "") +
          file.size.toLocaleString("en-US") +
          " bytes",
      ),
      node("div", issues.join(" · ") || "Passed basic file checks"),
    );
    list.append(row);
  }
}
el("placement").onchange = render;
el("choose").onclick = () => el("files").click();
el("clear").onclick = () => {
  generation++;
  uploads = [];
  render();
};
el("files").onchange = async () => {
  const batch = [...el("files").files];
  el("files").value = "";
  if (!batch.length) return;
  const token = ++generation;
  uploads = [];
  render();
  if (batch.length > 10 || batch.some((f) => f.size > 10000000)) {
    el("checks").textContent = "Choose up to 10 files, at most 10 MB each.";
    return;
  }
  for (const f of batch) {
    const item = { name: f.name, size: f.size, type: f.type };
    if (["image/jpeg", "image/png"].includes(f.type)) {
      try {
        const bytes = new Uint8Array(await f.slice(0, 8).arrayBuffer());
        if (!matchesHeader(f, bytes)) {
          item.type = "";
          throw new Error("Image format mismatch");
        }
        const bitmap = await createImageBitmap(f);
        item.width = bitmap.width;
        item.height = bitmap.height;
        bitmap.close();
      } catch {
        item.width = 0;
      }
    }
    if (token !== generation) return;
    uploads.push(item);
    render();
  }
};
run();
render();
