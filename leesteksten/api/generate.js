// Vercel serverfunctie. Twee stappen, zodat alle niveaus dezelfde verhaallijn volgen:
//   stap "verhaallijn": titel + korte verhaallijn
//   stap "tekst":       de volledige tekst voor één AVI-niveau
// Provider: GEMINI_API_KEY (voorrang, optioneel GEMINI_MODEL) of anders ANTHROPIC_API_KEY (optioneel ANTHROPIC_MODEL).
// Optioneel: ACCESS_CODE (toegangscode voor collega's).
const { AVI_NIVEAUS } = require("../avi.js");
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const soortNaam = (s) => (s === "informatief" ? "een informatieve tekst" : "een verhaal");

function promptVerhaallijn(p) {
  return [
    `Bedenk ${soortNaam(p.soort)} voor leerlingen van ${p.leeftijd} jaar over het onderwerp: "${p.onderwerp}".`,
    p.extra ? `Extra wensen van de leerkracht: ${p.extra}` : "",
    "Dezelfde inhoud wordt later in meerdere moeilijkheidsgraden uitgewerkt.",
    p.soort === "informatief"
      ? "Geef een korte titel en een lijstje van de belangrijkste punten in volgorde."
      : "Geef een korte titel, de hoofdpersonen (met voornamen) en de verhaallijn in vijf tot acht korte punten, met begin, probleem en einde.",
    "Gebruik gewone woorden, geen leenwoorden. Antwoord alleen in dit formaat:",
    "TITEL: <titel>",
    "VERHAALLIJN:",
    "<punten>",
  ].filter(Boolean).join("\n");
}

function promptTekst(p) {
  const n = AVI_NIVEAUS.find((x) => x.code === p.niveau);
  const verhaal = p.soort !== "informatief";
  return [
    `Schrijf een leestekst voor Microsoft Teams Reading Progress, voor Vlaamse leerlingen van ${p.leeftijd} jaar. Gebruik Nederlands zoals in Vlaanderen.`,
    `Titel: "${p.titel}". Onderwerp: "${p.onderwerp}".`,
    "Volg precies deze verhaallijn, ook als het niveau laag is:",
    p.verhaallijn,
    "",
    `Niveau: AVI ${n.code} (${n.leeftijd}). ${n.regels}`,
    `Lengte: ongeveer ${p.woorden} woorden.`,
    p.moeilijkheid ? `Specifieke leesmoeilijkheid: verwerk minstens tien woorden met ${p.moeilijkheid}.` : "",
    p.extra ? `Extra wensen van de leerkracht: ${p.extra}` : "",
    "",
    "Technische regels voor de spraakherkenning van Teams:",
    "- Schrijf alle getallen en eenheden voluit in letters (bijvoorbeeld twintig graden, niet 20 °C).",
    "- Gebruik geen afkortingen.",
    "- Vermijd vreemde leenwoorden (zoals show, team of weekend) en gebruik een Nederlands woord.",
    "",
    "Opmaak:",
    "- Schrijf elke zin op een nieuwe regel. Zet nooit twee zinnen op dezelfde regel.",
    "- Gebruik geen titel, geen kopjes, geen opsomming en geen opmaaktekens. Begin meteen met de eerste zin.",
    verhaal ? "- Gebruik veel directe rede (dialoog), zodat leerlingen intonatie en leestekens kunnen oefenen. Zet gesproken woorden altijd tussen aanhalingstekens, bijvoorbeeld: \"Kijk eens naar buiten!\" roept Milan." : "",
    "- Gebruik alleen bestaande Nederlandse woorden. Verzin geen woorden en vorm geen verkleinwoorden die niet bestaan.",
    "- Houd de inhoud passend voor de leeftijd van de leerlingen en schrijf geen feiten die niet kloppen.",
    "",
    "Antwoord alleen met de zinnen van de tekst.",
  ].filter((l) => l !== "").join("\n");
}

// Elke zin op een eigen regel en na elke vier zinnen een witregel. Dit doen we in code, zodat het altijd klopt.
function opmaak(tekst) {
  const schoon = tekst.replace(/\*\*|__/g, "").replace(/^#+\s*/gm, "");
  // Regels die midden in een zin eindigen (geen punt, vraagteken of uitroepteken) plakken we aan de volgende vast.
  const regels = [];
  for (const regel of schoon.split(/\r?\n/)) {
    const r = regel.trim();
    if (!r) continue;
    if (regels.length && !/[.!?]["”»]?$/.test(regels[regels.length - 1])) regels[regels.length - 1] += " " + r;
    else regels.push(r);
  }
  const zinnen = regels.flatMap((r) => r.split(/(?<=[.!?]["”»]?)\s+(?=["“«„]?[A-ZÀ-Ý])/).map((z) => z.trim()).filter(Boolean));
  const uit = [];
  zinnen.forEach((z, i) => { if (i && i % 4 === 0) uit.push(""); uit.push(z); });
  return uit.join("\n");
}

function parseerVerhaallijn(t) {
  const m = t.match(/TITEL\s*:\s*(.+)/i);
  const v = t.split(/VERHAALLIJN\s*:/i)[1];
  return { titel: (m ? m[1] : "").replace(/\*\*/g, "").trim(), verhaallijn: (v || t).trim() };
}

// Bij tijdelijke drukte (overbelasting) proberen we maximaal drie keer.
async function vraag(prompt, maxTokens) {
  for (let poging = 1; ; poging++) {
    try { return await vraagEenmaal(prompt, maxTokens); }
    catch (e) {
      if (poging >= 3 || !/high demand|overload|unavailable|try again/i.test(e.message)) throw e;
      await new Promise((r) => setTimeout(r, 3000 * poging));
    }
  }
}

async function vraagEenmaal(prompt, maxTokens) {
  if (process.env.GEMINI_API_KEY) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: maxTokens * 3 } }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data?.error?.message || "Fout bij het genereren.");
    const tekst = (data.candidates?.[0]?.content?.parts || []).map((x) => x.text || "").join("\n");
    if (!tekst.trim()) throw new Error("Het model gaf geen tekst terug" + (data.candidates?.[0]?.finishReason ? ` (${data.candidates[0].finishReason})` : "") + ".");
    return tekst;
  }
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: MODEL, max_tokens: maxTokens, messages: [{ role: "user", content: prompt }] }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data?.error?.message || "Fout bij het genereren.");
  return (data.content || []).filter((c) => c.type === "text").map((c) => c.text).join("\n");
}

async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ fout: "Alleen POST is toegestaan." });
  if (!process.env.GEMINI_API_KEY && !process.env.ANTHROPIC_API_KEY) return res.status(500).json({ fout: "Er is geen GEMINI_API_KEY of ANTHROPIC_API_KEY ingesteld op de server." });
  const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  if (process.env.ACCESS_CODE && b.toegangscode !== process.env.ACCESS_CODE) return res.status(401).json({ fout: "Toegangscode klopt niet." });

  const p = {
    onderwerp: String(b.onderwerp || "").trim().slice(0, 200),
    leeftijd: Math.min(Math.max(parseInt(b.leeftijd, 10) || 8, 5), 18),
    soort: b.soort === "informatief" ? "informatief" : "verhaal",
    extra: String(b.extra || "").trim().slice(0, 400),
    moeilijkheid: String(b.moeilijkheid || "").trim().slice(0, 200),
    titel: String(b.titel || "").trim().slice(0, 150),
    verhaallijn: String(b.verhaallijn || "").trim().slice(0, 3000),
    niveau: String(b.niveau || ""),
    woorden: Math.min(Math.max(parseInt(b.woorden, 10) || 300, 30), 900),
  };
  if (!p.onderwerp) return res.status(400).json({ fout: "Vul een onderwerp in." });
  try {
    if (b.stap === "verhaallijn") return res.status(200).json(parseerVerhaallijn(await vraag(promptVerhaallijn(p), 1000)));
    if (!AVI_NIVEAUS.some((n) => n.code === p.niveau)) return res.status(400).json({ fout: "Onbekend AVI-niveau." });
    if (!p.verhaallijn) return res.status(400).json({ fout: "Verhaallijn ontbreekt." });
    return res.status(200).json({ tekst: opmaak(await vraag(promptTekst(p), 3000)) });
  } catch (e) {
    return res.status(502).json({ fout: "Genereren mislukt: " + e.message });
  }
}
module.exports = handler;
module.exports.promptTekst = promptTekst;
module.exports.opmaak = opmaak;
