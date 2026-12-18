import assert from "node:assert/strict";
import test from "node:test";
import { enRepliques, NON_MENTIONNE, relire, verifierCitations } from "../lib/rapport.ts";
import { parisVersUtc } from "../lib/dates.ts";

test("words become one line per speaker", () => {
  const mot = (text, speaker_id, type = "word") => ({ text, type, speaker_id });
  assert.deepEqual(
    enRepliques([mot("Bonjour", "s0"), mot(" ", "s0", "spacing"), mot("Inès.", "s0"), mot(" ", "s0", "spacing"), mot("(rire)", "s1", "audio_event"), mot("Merci.", "s1")]),
    [{ qui: "Voix 1", texte: "Bonjour Inès." }, { qui: "Voix 2", texte: "Merci." }],
  );
});

test("an invented quote is removed, a real one stays", () => {
  const p = (texte, citation) => ({ texte, citation });
  const r = verifierCitations(
    { points_forts: [p("Anglais", "je parle ANGLAIS couramment"), p("Chef étoilé", "j'ai deux étoiles"), p("Coupé", "parle ang"), p(" ", "")], points_vigilance: [], experience: p("", ""), disponibilites: p("Le soir", "") },
    [{ qui: "Voix 1", texte: "Oui. Je parle anglais, couramment." }],
  );
  assert.deepEqual(r.points_forts.map((x) => x.citation), ["je parle ANGLAIS couramment", null, null]);
  assert.deepEqual(r.experience, { texte: NON_MENTIONNE, citation: null });
});

test("Paris time is stored in UTC, winter and summer", () => {
  assert.equal(parisVersUtc("2027-01-12T18:00"), "2027-01-12T17:00:00.000Z");
  assert.equal(parisVersUtc("2027-07-12T18:00"), "2027-07-12T16:00:00.000Z");
  assert.equal(parisVersUtc("n'importe quoi"), null);
});

test("the manager's corrections win, an emptied point disappears", () => {
  const draft = {
    points_forts: [{ texte: "Anglais", citation: "je parle anglais" }, { texte: "Rapide", citation: null }],
    points_vigilance: [], experience: { texte: "4 ans", citation: "quatre ans" }, disponibilites: { texte: "Le soir", citation: null },
  };
  const saisie = { "points_forts.0": "Anglais courant", "points_forts.1": "  ", "points_vigilance.plus": "Gros volume", experience: "", disponibilites: "Le soir" };
  const r = relire(draft, (nom) => saisie[nom] ?? "");
  assert.deepEqual(r.points_forts, [{ texte: "Anglais courant", citation: "je parle anglais" }]);
  assert.deepEqual(r.points_vigilance, [{ texte: "Gros volume", citation: null }]);
  assert.equal(r.experience.texte, NON_MENTIONNE);
});
