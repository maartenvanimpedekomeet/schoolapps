// Vercel serverfunctie: maakt één leestekst voor één AVI-niveau.
// Vereist de omgevingsvariabele ANTHROPIC_API_KEY.
// Optioneel: ACCESS_CODE (toegangscode voor collega's) en ANTHROPIC_MODEL.
const { AVI_NIVEAUS } = require("../avi.js");

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";

function bouwPrompt(p) {
  const niveau = AVI_NIVEAUS.find((n) => n.code === p.niveau);
  const soort = p.soort === "verhaal" ? "een verhalende tekst" : p.soort === "informatief" ? "een informatieve tekst" : "een tekst";
  return [
    `Schrijf ${soort} in het Nederlands (Vlaams-Nederlands, zoals gebruikt in Vlaamse scholen) over het onderwerp: "${p.onderwerp}".`,
    `Doelgroep: leerlingen van ${p.leeftijd} jaar. Leesniveau: AVI ${niveau.code} (${niveau.leeftijd}).`,
    `Taalkenmerken van dit niveau: ${niveau.regels}`,
    `Lengte: ongeveer ${p.woorden} woorden.`,
    p.extra ? `Extra wensen van de leerkracht: ${p.extra}` : "",
    "",
    "Regels:",
    "- De inhoud moet passen bij de leeftijd van de leerlingen, ook als het leesniveau lager ligt. Schrijf dus nooit kinderachtig.",
    "- De tekst moet feitelijk juist zijn. Verzin geen feiten, cijfers of namen van bestaande personen.",
    "- Gebruik alleen gewone tekst: geen opsomming, geen tabellen, geen afbeeldingen, geen markdown, geen opmaaktekens, geen emoji.",
    "- Gebruik gewone alinea's en eenvoudige leestekens (punt, komma, vraagteken, uitroepteken, aanhalingstekens). Vermijd afkortingen, haakjes en getallen in cijfers waar dat kan, omdat de tekst hardop gelezen en automatisch beoordeeld wordt.",
    "- Schrijf een korte, duidelijke titel.",
    "",
    "Antwoord in dit formaat en niets anders:",
    "TITEL: <titel>",
    "",
    "<tekst met lege regels tussen alinea's>",
  ].join("\n");
}

function parseer(tekst) {
  const regels = tekst.trim().split(/\r?\n/);
  let titel = "";
  if (/^\s*TITEL\s*:/i.test(regels[0])) titel = regels.shift().replace(/^\s*TITEL\s*:\s*/i, "").trim();
  const body = regels.join("\n").replace(/\*\*|__|^#+\s*/gm, "").trim();
  return { titel, tekst: body };
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ fout: "Alleen POST is toegestaan." });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(500).json({ fout: "ANTHROPIC_API_KEY is niet ingesteld op de server." });

  const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  if (process.env.ACCESS_CODE && b.toegangscode !== process.env.ACCESS_CODE) {
    return res.status(401).json({ fout: "Toegangscode klopt niet." });
  }
  const p = {
    onderwerp: String(b.onderwerp || "").trim().slice(0, 200),
    niveau: String(b.niveau || ""),
    leeftijd: Math.min(Math.max(parseInt(b.leeftijd, 10) || 9, 5), 18),
    woorden: Math.min(Math.max(parseInt(b.woorden, 10) || 150, 30), 600),
    soort: ["informatief", "verhaal"].includes(b.soort) ? b.soort : "",
    extra: String(b.extra || "").trim().slice(0, 400),
  };
  if (!p.onderwerp) return res.status(400).json({ fout: "Vul een onderwerp in." });
  if (!AVI_NIVEAUS.some((n) => n.code === p.niveau)) return res.status(400).json({ fout: "Onbekend AVI-niveau." });

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: MODEL, max_tokens: 2000, messages: [{ role: "user", content: bouwPrompt(p) }] }),
    });
    const data = await r.json();
    if (!r.ok) return res.status(502).json({ fout: data?.error?.message || "Fout bij het genereren." });
    const uit = (data.content || []).filter((c) => c.type === "text").map((c) => c.text).join("\n");
    return res.status(200).json(parseer(uit));
  } catch (e) {
    return res.status(502).json({ fout: "Genereren mislukt: " + e.message });
  }
};
module.exports.bouwPrompt = bouwPrompt;
module.exports.parseer = parseer;
