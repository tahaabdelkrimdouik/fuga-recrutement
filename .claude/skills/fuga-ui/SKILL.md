---
name: fuga-ui
description: Design system rules for the Fuga recruitment app (fuga-module). Use BEFORE creating or changing any screen, component, form, text or style in app/ or components/, and when npm run lint reports a design error.
---

# Fuga UI

A tool for RH, managers and chefs: on a phone between two services, on a computer for RH. Graphic, sunny, direct.

The look comes from Fuga's own site (fugafamily.com): cream paper, blue ink, square blocks, heavy headlines, small monospaced text. The object of the app is the **ticket**: every candidate is one, blue for salle, olive for cuisine. The ticket carries the color. Everything around it stays quiet.

Don't copy Fuga's logo, fonts, illustrations or photos. The wordmark is plain text.

## Before you write

1. Read `components/` and reuse what is there. The table below says what exists.
2. If nothing fits, look for the shadcn component: `npx shadcn@latest add <name>`.
3. Write a new component in `components/` only when a pattern is used on a screen and neither of the above covers it.

## Three layers

| Layer | Contains | Rule |
| --- | --- | --- |
| `app/` | Pages, data, server actions | Places components. Only flex, grid, `gap-2`, `gap-4`, `gap-8`, `w-full`, `min-w-0` |
| `components/` | Fuga patterns | The only place for colors, type, borders and padding, always through tokens |
| `components/ui/` and `app/globals.css` | shadcn and tokens | Locked. See "Changing the system" |

## What exists

| Need | Use |
| --- | --- |
| Top of a page | `BackLink`, then `PageHeader` (title, meta, action). The candidate page uses `Ticket` as its title |
| A titled block | `Section` |
| Two blocks side by side on a computer | `Columns` |
| Candidate in a list | `TicketList` |
| Candidate page | `Ticket`, which includes `StageRail` |
| Count and filter by step | `StageFilter`, home page only |
| Label and value pairs | `InfoList`, with `TextLink` |
| Free text written by someone | `Note` |
| Recording an interview | `InterviewRecorder` |
| Interview report | `ReportForm` (draft to correct), `Report` (validated), `Transcript` |
| Decision after the trial | `DebriefForm`, then `DebriefSummary` |
| RH confirms the hire | `HireForm`, then `PayfitPreview` |
| Slack reminder | `SlackReminder` |
| Something sent to Skello or Payfit | `Section` with meta "Simulation", a `Note` saying nothing is sent, then `InfoList` |
| Date | `jour`, `jourLong`, `heure` and `jourHeure` in `lib/dates.ts` (Paris time) |
| Form | `FieldGroup`, `Field`, `FieldLabel`, then `Input` or `Textarea` |
| Choice of 2 to 4 options | `ChoiceField` |
| RH profile, new or corrected | `CandidateForm` |
| Login | `LoginForm` |
| Moving a trial, refusing a candidate | `TrialDateForm`, `RefusalForm`: one quiet button, the form opens on tap |
| Sending a form | `Button` with `type="submit"`, disabled while sending, errors in `FieldError` |
| Other action | `Button`: `default`, `outline`, `ghost`, `destructive` |
| Empty list, error, not found | `Message` |

## Tokens

- Text: `foreground`, or `muted-foreground` for secondary text. No third grey.
- Surfaces: `background` for the page, `card` with a `border` for content, `muted` for hover.
- `primary` is the blue ink: the main button, links, the selected option and the step in progress.
- `salle`, `cuisine` and `ticket-foreground` are for tickets only. The role is always written too, never color alone.
- `destructive` is for a refusal, an error or a deletion.
- Sizes: `text-xs`, `text-sm`, `text-base`, `text-xl` for section titles, `text-3xl` for page titles and counts.
- Weights: normal, medium, and bold for titles, names and counts.
- `font-mono` is for small facts: dates, contracts, who acts, field names in `InfoList`. Never for sentences, titles or buttons.
- Spacing: 1, 2, 3, 4, 6, 8, 16. Between sections `gap-8`, inside a section `gap-3`.
- Corners are square. No shadow, no gradient.
- Anything you tap is at least 44px tall (`h-11`).
- Icons: lucide, `size-4`, color of the text next to them, only when they add meaning.

## Text

- French, "tu", sentence case. No final period on labels, titles, buttons and one-line help.
- No emoji, no exclamation mark, no uppercase labels, no middle dots between words.
- A button says what it does: "Créer la fiche", not "Valider".
- Stage, role and contract names come from `ETAPES`, `POSTES` and `CONTRATS` in `lib/db.ts`. Never retype them.

## One primary action

Each screen has one `default` button, for the step in progress. Every other action is `outline` or `ghost`.

## Changing the system

`npm run lint` fails if a token, a file in `components/ui/` or `.oxlintrc.json` changes. Don't work around it, don't add a disable comment and don't loosen a rule.

1. Tell the user what you want to change and why the current system can't do it.
2. Wait for a yes.
3. Make the change, then run `npm run design:unlock`.

Adding a new shadcn component follows the same steps. Before locking it, set its height to `h-11` if it can be tapped, and delete the variants the app doesn't use.

## Done means

1. `npm run lint` passes.
2. You looked at the screen at 375px and 1280px wide in the browser, with real content and a long name.
3. Nothing scrolls sideways, and the main action is visible without hunting.
