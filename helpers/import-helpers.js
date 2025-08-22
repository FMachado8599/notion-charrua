export function decodeHtmlEntities(str = "") {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'");
}

export function sanitizeTagName(name = "") {
  let s = decodeHtmlEntities(name);
  s = s.replace(/,/g, " / "); // <- Notion no permite comas en multi_select
  s = s.replace(/\s+/g, " ").trim(); // colapsa espacios
  if (s.length > 90) s = s.slice(0, 90); // opcional: límite defensivo
  return s || "N/A";
}
