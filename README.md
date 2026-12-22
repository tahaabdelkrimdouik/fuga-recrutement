# Fuga Recrutement

Module qui suit un candidat de l'appel RH à la décision d'embauche, testable sur téléphone.

App : https://fuga-recrutement.douikkarim5.workers.dev (candidats fictifs uniquement)

## Tester en 5 minutes

Les deux codes d'accès sont dans l'email. Les candidats sont fictifs : tu peux tout modifier.

**Avec le code restaurant**

1. Ouvre **Thomas Leroy** et touche « Enregistrer l'entretien ». Accepte le micro.
2. Joue un court entretien, au calme. Par exemple : « J'ai travaillé un an comme serveur. Je ne connais pas bien les vins. Je suis libre tous les soirs sauf le dimanche. »
3. Touche « Arrêter et analyser ». Le rapport arrive en une dizaine de secondes.
4. Corrige le rapport, choisis une date d'essai et valide. La fiche montre le rappel Slack et le créneau prévu pour Skello.
5. Remplis le débrief : réponds oui, explique pourquoi et donne les dates du CDD.

**Avec le code RH** (bouton « Changer d'accès », en haut)

6. Rouvre Thomas, ajoute un email et valide l'embauche. La fiche prévue pour Payfit s'affiche.

Pour aller plus vite, ces fiches sont déjà à une étape précise :

| Candidat | Accès | À voir |
| --- | --- | --- |
| Lucas Martin | Restaurant | Un brouillon de l'IA, avec une phrase « à vérifier » |
| Camille Roux | Restaurant | Le rappel Slack, l'essai à déplacer, le débrief d'un CDI |
| Yanis Moreau | RH | Une embauche à valider ou à refuser |
| Inès Caron | RH | La fiche Payfit |
| Karim Benali | Les deux | Un candidat non retenu |

Les messages partent dans mon Slack de test. L'app montre le texte exact.

Si le micro est bloqué, autorise-le dans les réglages du navigateur, ou choisis un fichier audio. Il y en a quatre dans `tests/audio/`.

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

Il faut Node 24, un projet Supabase, un compte Cloudflare, un compte ElevenLabs et une app Slack avec le droit `chat:write`.

1. Exécuter `supabase/schema.sql` dans l'éditeur SQL de Supabase.
2. Mettre l'adresse du projet Supabase dans `cloudflare.config.ts`.
3. Copier `.dev.vars.example` vers `.dev.vars` et remplir les clés. Les deux clés `CLOUDFLARE_` ne servent qu'au script `essai-ia.mjs` : l'app utilise directement l'IA de son compte Cloudflare. `CODE_RH` et `CODE_RESTAURANT` sont à inventer, en minuscules.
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
