// Gedeeld tussen de pagina en de serverfunctie.
// De richtleeftijden zijn een standaardschema: pas ze aan naar het AVI-schema van jullie school.
const AVI_NIVEAUS = [
  { code: "Start", leeftijd: "± 6 jaar",     regels: "Zeer korte zinnen van 3 tot 6 woorden. Alleen heel eenvoudige, korte woorden van één of twee lettergrepen. Veel herhaling. Geen moeilijke lettercombinaties." },
  { code: "M3",    leeftijd: "± 7 jaar",     regels: "Korte zinnen van 4 tot 7 woorden. Eenvoudige woorden van één of twee lettergrepen. Veel herhaling, korte alinea's." },
  { code: "E3",    leeftijd: "± 7–8 jaar",   regels: "Korte zinnen van 5 tot 8 woorden. Vooral woorden van één of twee lettergrepen, af en toe drie. Eenvoudige zinsbouw." },
  { code: "M4",    leeftijd: "± 8 jaar",     regels: "Zinnen van 6 tot 9 woorden. Woorden van één tot drie lettergrepen. Eenvoudige zinsbouw, af en toe een bijzin." },
  { code: "E4",    leeftijd: "± 8–9 jaar",   regels: "Zinnen van 7 tot 10 woorden. Woorden tot vier lettergrepen komen voor. Eenvoudige bijzinnen zijn mogelijk." },
  { code: "M5",    leeftijd: "± 9 jaar",     regels: "Zinnen van 8 tot 12 woorden. Langere woorden en samenstellingen zijn mogelijk. Bijzinnen komen geregeld voor." },
  { code: "E5",    leeftijd: "± 9–10 jaar",  regels: "Zinnen van 8 tot 14 woorden. Samengestelde en afgeleide woorden. Geregeld bijzinnen en wat moeilijkere woorden." },
  { code: "M6",    leeftijd: "± 10 jaar",    regels: "Gevarieerde zinnen tot ongeveer 16 woorden. Langere en moeilijkere woorden, ook vaktaal die in de tekst wordt uitgelegd." },
  { code: "E6",    leeftijd: "± 10–11 jaar", regels: "Gevarieerde en samengestelde zinnen. Moeilijkere woorden en vaktaal, soms met overdrachtelijk taalgebruik." },
  { code: "M7",    leeftijd: "± 11 jaar",    regels: "Volwaardige zinsbouw met lange zinnen en bijzinnen. Rijke woordenschat en vaktaal. Overdrachtelijk taalgebruik komt voor." },
  { code: "E7",    leeftijd: "± 11–12 jaar", regels: "Rijke, gevarieerde zinsbouw en woordenschat, ook abstracte woorden. Geschikt voor vlotte lezers." },
  { code: "Plus",  leeftijd: "12+ jaar",     regels: "Onbeperkte zinsbouw en woordenschat, zoals in teksten voor oudere kinderen en jongeren." },
];
if (typeof module !== "undefined") module.exports = { AVI_NIVEAUS };
