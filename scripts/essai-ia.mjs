// Runs the real transcription and report on test interviews, to read the result by eye.
// node --env-file=.dev.vars scripts/essai-ia.mjs <folder with ines.m4a, lucas.m4a, karim.m4a>
// MODELE=@cf/... tries another model.
// Without a folder, the written interviews are used and only the report is tested.
import { readFileSync, readdirSync } from "node:fs";
import { rediger, transcrire } from "../lib/rapport.ts";

const dossier = new URL("../tests/entretiens/", import.meta.url);
const audios = process.argv[2];

const resultats = await Promise.all(
  readdirSync(dossier).map(async (fichier) => {
    const nom = fichier.replace(".json", "");
    const test = JSON.parse(readFileSync(new URL(fichier, dossier), "utf8"));
    const debut = Date.now();
    const repliques = audios
      ? await transcrire(new Blob([readFileSync(`${audios}/${nom}.m4a`)]), process.env.ELEVENLABS_API_KEY)
      : test.tours.map(([qui, texte]) => ({ qui: qui === "M" ? "Voix 1" : "Voix 2", texte }));
    const transcrit = Date.now();
    const rapport = await rediger(repliques, test.poste, test.contrat, { compte: process.env.CLOUDFLARE_ACCOUNT_ID, cle: process.env.CLOUDFLARE_AI_TOKEN }, process.env.MODELE || undefined);
    return { nom, attendu: test.attendu, tours: test.tours.length, secondes: [(transcrit - debut) / 1000, (Date.now() - transcrit) / 1000], repliques, rapport };
  }),
);
console.log(JSON.stringify(resultats, null, 1));
