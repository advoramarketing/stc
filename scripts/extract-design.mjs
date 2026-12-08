// Haalt de vaste onderdelen uit het ontwerp (design/index.html):
// de stijlen, de vormen van de tetrisblokken, de fotolijst en de twee fotomozaïeken.
// Draai opnieuw met `npm run extract` als het ontwerp wijzigt.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const html = readFileSync("design/index.html", "utf8");
mkdirSync("lib/generated", { recursive: true });

// 1. stijlen
const styles = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
const css = styles[1]
  .replaceAll("url(media/", "url(/media/")
  .replace('--font:"Nunito",', '--font:var(--f-nunito),"Nunito",')
  .replace('--head:"Fredoka",', '--head:var(--f-fredoka),"Fredoka",');
writeFileSync("app/design.css", "/* Gegenereerd uit design/index.html met `npm run extract`. Niet met de hand aanpassen. */\n" + css.trim() + "\n");

// 2. vormen van de blokken
const defs = html.match(/<svg width="0" height="0"[^>]*><defs>([\s\S]*?)<\/defs><\/svg>/)[1];
writeFileSync("lib/generated/clipdefs.ts", "export const CLIP_DEFS = " + JSON.stringify(defs) + ";\n");

// 3. foto's
const pics = JSON.parse(html.match(/const PICS=(\[\[[\s\S]*?\]\]);/)[1]).map(([id, , , alt]) => [id, alt]);
// De site heeft geen video's meer: waar het ontwerp een videoblok had, komt een van deze foto's.
const EXTRA = [["k-wafel", "Luikse wafels op het rooster"], ["s-toog2", "Bakken roomijs in de toog"]];
pics.push(...EXTRA);
let extra = 0;

// 4. mozaïeken
const vars = (s) => Object.fromEntries(s.split(";").filter(Boolean).map((p) => { const i = p.indexOf(":"); return [p.slice(0, i), p.slice(i + 1)]; }));
const tets = [...html.matchAll(/<ul class="tet ?([^"]*)" style="([^"]*)"[^>]*>([\s\S]*?)<\/ul>/g)].map(([, cls, style, body]) => ({
  cls: cls.trim(),
  vars: vars(style),
  items: [...body.matchAll(/<li style="([^"]*)">([\s\S]*?)<\/li>/g)].map(([, st, inner]) => {
    let m;
    if ((m = inner.match(/data-pic="([^"]+)"/))) return { vars: vars(st), kind: "pic", id: m[1] };
    if (inner.includes("data-vid=")) return { vars: vars(st), kind: "pic", id: EXTRA[extra++ % EXTRA.length][0] };
    m = inner.match(/<a href="#([^"]+)"><span class="tt ([a-z]+)"><span class="tx">([^<]+)</);
    return { vars: vars(st), kind: "link", href: "/" + m[1], tone: m[2], text: m[3] };
  }),
}));
if (tets.length !== 2) throw new Error("Verwacht twee mozaïeken, vond er " + tets.length);
writeFileSync(
  "lib/generated/tetris.ts",
  `// Gegenereerd uit design/index.html met \`npm run extract\`.
export type TetItem = { vars: Record<string, string> } & ({ kind: "pic"; id: string } | { kind: "link"; href: string; tone: string; text: string });
export type Tet = { cls: string; vars: Record<string, string>; items: TetItem[] };
export const PICS: [string, string][] = ${JSON.stringify(pics)};
export const TET_HOME: Tet = ${JSON.stringify(tets[0])};
export const TET_ZOMERS: Tet = ${JSON.stringify(tets[1])};
`
);
console.log(`css ${css.length} tekens, ${pics.length} foto's, mozaïeken: ${tets.map((t) => t.items.length).join(" en ")} blokken`);
