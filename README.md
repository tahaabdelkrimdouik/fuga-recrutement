# Fuga Recrutement

Module qui suit un candidat de l'appel RH à la décision d'embauche, testable sur téléphone.

App : https://fuga-recrutement.douikkarim9.workers.dev (candidats fictifs uniquement)

## Le parcours

1. Les RH créent la fiche après l'appel : CV, poste, contrat, notes.
2. Le manager enregistre l'entretien. L'IA écrit un brouillon de rapport, il le corrige et fixe l'essai.
3. Slack rappelle l'essai à l'équipe 2 heures avant.
4. L'équipe remplit le débrief. Les champs changent selon le contrat.
5. Les RH valident ou refusent, et le module prépare la fiche Payfit.

En cours de route : les RH corrigent la fiche, l'équipe déplace l'essai (le rappel Slack suit) ou refuse le candidat avant l'essai. L'audio est effacé dès que la décision est prise.

Deux codes d'accès, un pour les RH et un pour le restaurant. Chacun ne peut agir que sur ses étapes, et le serveur le vérifie à chaque action.

Skello et Payfit sont simulés : l'écran montre ce qui serait envoyé.

## Où regarder

| Fichier | Rôle |
| --- | --- |
| `lib/rapport.ts` | Transcription, consignes de l'IA, vérification des citations |
| `lib/debrief.ts` | Règles du débrief selon le contrat |
| `lib/slack.ts` | Rappel programmé |
| `lib/session.ts`, `lib/acces.ts` | Codes d'accès et session signée |
| `app/candidats/[id]/actions.ts` | Ce que chaque étape enregistre |
| `supabase/schema.sql` | Table et espaces de stockage |
| `tests/entretiens/` | Entretiens fictifs, avec ce que le rapport doit contenir |

## Lancer le projet

Il faut Node 24, un projet Supabase, un compte ElevenLabs, un jeton Cloudflare Workers AI et une app Slack avec le droit `chat:write`.

1. Exécuter `supabase/schema.sql` dans l'éditeur SQL de Supabase.
2. Mettre l'adresse du projet Supabase dans `cloudflare.config.ts`.
3. Copier `.dev.vars.example` vers `.dev.vars` et remplir les clés. `CODE_RH` et `CODE_RESTAURANT` sont à inventer, en minuscules.
4. `npm install`, puis `npm run dev`.

## Vérifier

```sh
npm run lint                                                   # style, types et tests
node --env-file=.dev.vars scripts/essai-ia.mjs tests/audio     # les vrais rapports de l'IA, à relire
```

## Publier

```sh
npm run build
npx cf deploy --prebuilt --secrets-file .dev.vars
```
