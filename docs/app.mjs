import { samples, review, report } from "./review.mjs";
import { docs, lookup, matchesHeader } from "./specs.mjs";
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
let uploads = samples(),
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
            el("check").scrollIntoView();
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
let selected = 0,
  sample = true,
  busy = false;
const booked = () => images.find((d) => d.id === el("placement").value);
function preview(file) {
  const box = el("proof");
  box.replaceChildren();
  el("caption").textContent = file ? file.name : "";
  if (!file?.width) {
    box.textContent = file
      ? "Preview unavailable"
      : busy
        ? "Checking files…"
        : "Drop images here";
    return;
  }
  const art = node("div", "");
  art.className = "art";
  art.style.aspectRatio = file.width + "/" + file.height;
  art.style.width =
    "min(100%, " + Math.min(450, (270 * file.width) / file.height) + "px)";
  if (sample) {
    art.classList.add("orbit", "v" + file.variant);
    const rings = node("div", "");
    rings.className = "rings";
    for (let i = 0; i < 13; i++) {
      const ring = node("i", "");
      ring.style.transform = "rotate(" + i * 10 + "deg)";
      rings.append(ring);
    }
    art.append(
      rings,
      node("b", "Orbit"),
      node("span", "Sound in motion"),
      node("strong", "Explore ↗"),
    );
  } else {
    const img = new Image();
    img.alt = "Selected creative";
    img.src = file.url;
    art.append(img);
  }
  box.append(art);
  el("caption").textContent =
    file.width + " × " + file.height + " px  /  " + file.name;
}
function render() {
  const spec = booked();
  el("spec").replaceChildren(
    spec.size + " px · JPG or PNG · " + spec.limit + " KB max ",
    source(spec),
  );
  const rows = review(spec, uploads);
  const failed = rows.filter((r) => r.actions.length).length;
  el("batch").textContent = sample ? "Sample batch" : "Your files";
  el("summary").textContent = busy
    ? "Checking files…"
    : !rows.length
      ? "No files selected"
      : rows.length -
        failed +
        " passed · " +
        failed +
        " need" +
        (failed === 1 ? "s" : "") +
        " changes";
  el("notice").textContent = sample
    ? "Illustrative previews and sample file sizes."
    : "Basic checks only. Review artwork and tracking separately.";
  el("clear").hidden = !busy && !rows.length;
  el("download").disabled = busy || !rows.length;
  el("sample").hidden = sample && spec === images[0] && selected === 0;
  const list = el("checks");
  list.replaceChildren();
  rows.forEach(({ file, actions }, i) => {
    const row = button("", () => {
      selected = i;
      preview(file);
      for (const b of list.children) b.setAttribute("aria-pressed", b === row);
      el("sample").hidden = sample && spec === images[0] && selected === 0;
    });
    row.className = actions.length ? "fail" : "pass";
    row.setAttribute("aria-pressed", selected === i);
    const detail = node("div", "");
    detail.append(
      node("strong", file.name),
      node(
        "div",
        (file.width ? file.width + "×" + file.height + " px · " : "") +
          file.size.toLocaleString("en-US") +
          " bytes",
      ),
    );
    if (actions.length) detail.append(node("em", actions.join(" · ")));
    row.append(detail, node("b", actions.length ? "Fix" : "Pass"));
    list.append(row);
  });
  preview(uploads[selected]);
}
function reset(useSample = false) {
  generation++;
  for (const file of uploads) if (file.url) URL.revokeObjectURL(file.url);
  sample = useSample;
  if (sample) el("placement").selectedIndex = 0;
  uploads = sample ? samples() : [];
  busy = false;
  selected = 0;
  el("error").textContent = "";
  render();
}
el("sample").onclick = () => reset(true);
el("clear").onclick = () => reset();
el("placement").onchange = render;
el("choose").onclick = () => el("files").click();
el("download").onclick = () => {
  const link = node("a", "");
  const blob = new Blob(["\uFEFF", report(booked(), uploads, sample)], {
    type: "text/csv;charset=utf-8",
  });
  link.href = URL.createObjectURL(blob);
  link.download =
    (sample ? "sample-" : "") + "preflight-" + booked().id + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
el("files").onchange = () => {
  load([...el("files").files]);
  el("files").value = "";
};
const desk = el("check");
desk.ondragover = (e) => {
  e.preventDefault();
  desk.classList.add("drag");
};
desk.ondragleave = (e) => {
  if (!desk.contains(e.relatedTarget)) desk.classList.remove("drag");
};
desk.ondrop = (e) => {
  e.preventDefault();
  desk.classList.remove("drag");
  load([...e.dataTransfer.files]);
};
async function load(batch) {
  if (!batch.length) return;
  if (batch.length > 10 || batch.some((f) => f.size > 10000000)) {
    el("error").textContent =
      "Batch unchanged. Choose up to 10 files, at most 10 MB each.";
    return;
  }
  reset();
  busy = true;
  render();
  const token = generation;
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
    if (item.width) item.url = URL.createObjectURL(f);
    uploads.push(item);
    render();
  }
  busy = false;
  render();
}
run();
render();
