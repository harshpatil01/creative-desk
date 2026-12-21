// The demo uses fictional metadata. Real files are decoded in app.mjs.
export function samples() {
  return [
    ["orbit_DE_300x250_v01.png", 300, 250, 124000],
    ["orbit_DE_300x600_v01.png", 300, 600, 147000],
    ["orbit_DE_300x250_v02.png", 300, 250, 186000],
  ].map(([name, width, height, size], variant) => ({
    name,
    width,
    height,
    size,
    variant,
    type: "image/png",
  }));
}

import { check } from "./specs.mjs";

export function review(spec, files) {
  return files.map((file) => {
    const issues = check(spec, file);
    const actions = issues.map((issue) => {
      if (issue.startsWith("Expected")) return "Resize to " + spec.size + " px";
      if (issue.startsWith("Over"))
        return (
          "Reduce by " +
          (file.size - spec.limit * 1000).toLocaleString("en-US") +
          " bytes"
        );
      return issue;
    });
    return { file, actions };
  });
}

function cell(value) {
  const text = String(value).replace(/[\r\n]/g, " ");
  const prefix = /^\s*[=+@-]/.test(text) ? "'" : "";
  return '"' + prefix + text.replaceAll('"', '""') + '"';
}

export function report(spec, files, sample) {
  const rows = [
    [
      "Source",
      "File",
      "Placement",
      "Required px",
      "Limit KB",
      "Actual px",
      "Bytes",
      "Basic checks",
      "Corrections",
    ],
  ];
  for (const { file, actions } of review(spec, files)) {
    rows.push([
      sample ? "Sample" : "Local",
      file.name,
      spec.name,
      spec.size,
      spec.limit,
      file.width ? file.width + "×" + file.height : "Unknown",
      file.size,
      actions.length ? "Fix" : "Pass",
      actions.join(" / "),
    ]);
  }
  return rows.map((row) => row.map(cell).join(",")).join("\r\n");
}
