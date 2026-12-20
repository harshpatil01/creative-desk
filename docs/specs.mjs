// Invented publisher playbook. All limits are illustrative.
export const placements = [
  ["Medium rectangle", 300, 250, 150, 240],
  ["Half page", 300, 600, 200, 300],
  ["Leaderboard", 728, 90, 120, 200],
  ["Billboard", 970, 250, 250, 350],
  ["Mobile banner", 320, 50, 80, 150],
].map(([name, width, height, image, html]) => ({
  name,
  width,
  height,
  image,
  html,
  size: width + "×" + height,
}));
export const docs = placements.flatMap((p, i) =>
  ["image", "html"].map((type) => ({
    id: (type === "image" ? "D" : "H") + "0" + (i + 1),
    title:
      p.name + " · " + p.size + " " + (type === "image" ? "image" : "HTML5"),
    ...p,
    type,
    limit: p[type],
    section: "Asset requirements",
    answer:
      type === "image"
        ? "Supply a " + p.size + " px JPG or PNG up to " + p.image + " KB."
        : "Supply a " +
          p.size +
          " px HTML5 creative as a ZIP up to " +
          p.html +
          " KB.",
    note:
      type === "image"
        ? "Use one static image at the booked dimensions. Check the artwork and destination before launch."
        : "Include index.html at the ZIP root and supply a separate fallback image. Review the click tag and test the bundle manually.",
  })),
);
docs.push(
  {
    id: "O01",
    title: "Creative naming",
    section: "Handoff",
    pattern: /\b(naming|filename|file name|name my|name a)\b/,
    answer: "Name each file campaign_market_size_version.ext.",
    note: "Example: orbit_DE_300x250_v02.png. Increment the version when replacing a file.",
  },
  {
    id: "O02",
    title: "Landing pages",
    section: "Click testing",
    pattern: /\b(landing|destination|click through|clickthrough|url)\b/,
    answer:
      "Open the final HTTPS destination and check the market, product and tracking parameters.",
    note: "Test on mobile and desktop. Hold the placement if a redirect leads to the wrong product.",
  },
  {
    id: "O03",
    title: "Launch review",
    section: "Preflight",
    pattern: /\b(launch|go live|preflight|checklist)\b/,
    answer:
      "Confirm dates, time zone, booked units, creative approval and click tracking before launch.",
    note: "Record the reviewer and test timestamp. Escalate unresolved discrepancies before activation.",
  },
  {
    id: "O04",
    title: "Delivery shortfall",
    section: "Troubleshooting",
    pattern: /\b(under ?delivery|behind pace|underpacing|slow delivery)\b/,
    answer:
      "Compare planned and actual delivery over the same reporting window, then check caps and targeting.",
    note: "Record the remaining goal and time. Ask the campaign owner before changing any delivery settings.",
  },
  {
    id: "O05",
    title: "Proof of activation",
    section: "Evidence",
    pattern: /\b(proof|screenshot|evidence)\b/,
    answer:
      "Capture the live placement, page, device and timestamp in the activation log.",
    note: "Use a test session. Remove personal identifiers from evidence before sharing.",
  },
);
export function lookup(question) {
  const q = question
    .toLowerCase()
    .replace(/(\d)\s*[x×]\s*(?=\d)/g, "$1x")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  const sizes = q.match(/\d+x\d+/g) || [];
  const found = placements.filter(
    (p) =>
      sizes.includes(p.width + "x" + p.height) ||
      q.includes(p.name.toLowerCase()),
  );
  const html = /\b(html5?|zip)\b/.test(q),
    image = /\b(png|jpe?g|static|image)\b/.test(q);
  const topics = docs.filter((d) => d.pattern?.test(q));
  if (
    !q ||
    /\b(video|audio|gif|mp4|webp|price|cost|cpm|animation|duration|budget|deadline|legal|rates?|billing|invoice|frequency|bitrate|sla|fees?|seconds?|loops?|fonts?|contact)\b/.test(
      q,
    )
  )
    return [];
  if (sizes.length || found.length || html || image) {
    if (
      found.length !== 1 ||
      sizes.some((s) => s !== found[0].width + "x" + found[0].height) ||
      topics.length
    )
      return [];
    return docs.filter(
      (d) =>
        d.size === found[0].size &&
        (html === image || d.type === (html ? "html" : "image")),
    );
  }
  return topics.length === 1 ? topics : [];
}
export function check(spec, file) {
  const issues = [];
  if (!file.size) issues.push("Empty file");
  if (file.size > spec.limit * 1000) issues.push("Over " + spec.limit + " KB");
  if (
    !/\.(jpe?g|png)$/i.test(file.name) ||
    !["image/png", "image/jpeg"].includes(file.type)
  )
    issues.push("Use JPG or PNG");
  if (!file.width || !file.height) issues.push("Cannot read dimensions");
  else if (file.width !== spec.width || file.height !== spec.height)
    issues.push("Expected " + spec.size + " px");
  return issues;
}

export function matchesHeader(file, bytes) {
  const png = /\.png$/i.test(file.name) && file.type === "image/png";
  const jpeg = /\.jpe?g$/i.test(file.name) && file.type === "image/jpeg";
  if (!png && !jpeg) return false;
  const signature = png ? [137, 80, 78, 71, 13, 10, 26, 10] : [255, 216, 255];
  return signature.every((value, index) => bytes[index] === value);
}
