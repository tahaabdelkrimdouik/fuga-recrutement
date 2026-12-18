"use client";

import { Mic, Square } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { preparerEnvoi, redigerRapport, transcrireEntretien } from "@/app/candidats/[id]/actions";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const DUREE_MAX = 10 * 60;
const TAILLE_MAX = 50 * 1024 * 1024;

const chrono = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

type Props = { id: string; transcrit: boolean };

/** Records the interview on the phone, then transcribes it and writes the draft report. */
export function InterviewRecorder({ id, transcrit }: Props) {
  const router = useRouter();
  const [secondes, setSecondes] = useState<number | null>(null);
  const [travail, setTravail] = useState("");
  const [erreur, setErreur] = useState("");
  const [audio, setAudio] = useState<Blob | null>(null);
  const [texteGarde, setTexteGarde] = useState(transcrit);
  const recorder = useRef<MediaRecorder | null>(null);
  const occupe = secondes !== null || travail !== "";

  // Leaving now would lose the recording.
  useEffect(() => {
    if (!occupe) return;
    const prevenir = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", prevenir);
    return () => window.removeEventListener("beforeunload", prevenir);
  }, [occupe]);

  useEffect(() => () => recorder.current?.stream.getTracks().forEach((t) => t.stop()), []);

  async function enregistrer() {
    setErreur("");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setErreur("Le micro est bloqué. Autorise-le dans les réglages du navigateur.");
      return;
    }
    // A phone that goes to sleep stops recording.
    const ecran = await navigator.wakeLock?.request("screen").catch(() => null);
    const r = new MediaRecorder(stream, { audioBitsPerSecond: 64_000 });
    recorder.current = r;
    const morceaux: Blob[] = [];
    const debut = Date.now();
    const horloge = setInterval(() => {
      const s = Math.floor((Date.now() - debut) / 1000);
      setSecondes(s);
      if (s >= DUREE_MAX && r.state === "recording") r.stop();
    }, 500);
    r.ondataavailable = (e) => morceaux.push(e.data);
    r.onstop = () => {
      clearInterval(horloge);
      stream.getTracks().forEach((t) => t.stop());
      void ecran?.release();
      setSecondes(null);
      void analyser(new Blob(morceaux, { type: r.mimeType.split(";")[0] }));
    };
    r.start();
    setSecondes(0);
  }

  async function analyser(source: Blob | null) {
    setErreur("");
    setAudio(source);
    try {
      if (source) {
        setTravail("Envoi de l'audio");
        const envoi = await preparerEnvoi(id, source.type);
        if (!envoi.url || !envoi.chemin) return setErreur(envoi.erreur ?? "Envoi impossible.");
        const res = await fetch(envoi.url, { method: "PUT", headers: { "Content-Type": source.type || "audio/mpeg" }, body: source });
        if (!res.ok) return setErreur("L'audio n'est pas parti. Il est gardé ici, réessaie.");
        setTravail("Transcription");
        const texte = await transcrireEntretien(id, envoi.chemin);
        if (texte.erreur) return setErreur(texte.erreur);
        setAudio(null);
        setTexteGarde(true);
      }
      setTravail("Écriture du rapport");
      const rapport = await redigerRapport(id);
      if (rapport.erreur) return setErreur(rapport.erreur);
      router.refresh();
    } catch {
      setErreur("Pas de connexion. Rien n'est perdu, réessaie.");
    } finally {
      setTravail("");
    }
  }

  function importer(fichier: File | undefined) {
    if (!fichier) return;
    if (fichier.size > TAILLE_MAX) return setErreur("Ce fichier est trop lourd (50 Mo maximum).");
    void analyser(fichier);
  }

  if (secondes !== null) {
    return (
      <div className="flex flex-col gap-4 bg-primary p-4 text-primary-foreground">
        <p className="font-mono text-sm">Enregistrement en cours</p>
        <p className="font-mono text-3xl font-bold tabular-nums">{chrono(secondes)}</p>
        <p className="text-sm">Garde cette page ouverte. Arrêt automatique à 10 minutes.</p>
        <Button variant="outline" onClick={() => recorder.current?.stop()}>
          <span className="flex items-center gap-2 text-foreground">
            <Square aria-hidden /> Arrêter et analyser
          </span>
        </Button>
      </div>
    );
  }

  if (travail) {
    return (
      <div role="status" className="flex flex-col gap-1 border bg-card p-4">
        <p className="text-base font-bold">{travail}</p>
        <p className="text-sm text-muted-foreground">Moins d'une minute en général. Garde cette page ouverte.</p>
      </div>
    );
  }

  const reprise = audio !== null || texteGarde;
  return (
    <div className="flex flex-col gap-4 border bg-card p-4">
      {erreur && <FieldError>{erreur}</FieldError>}
      {reprise && <Button onClick={() => analyser(audio)}>{audio ? "Réessayer" : "Écrire le rapport"}</Button>}
      <p>Préviens le candidat que l'entretien est enregistré, et demande-lui son accord.</p>
      <Button variant={reprise ? "outline" : "default"} onClick={enregistrer}>
        <Mic aria-hidden /> {reprise ? "Refaire l'enregistrement" : "Enregistrer l'entretien"}
      </Button>
      <Field>
        <FieldLabel htmlFor="audio">Ou choisir un audio déjà enregistré</FieldLabel>
        <Input id="audio" type="file" accept="audio/*,.m4a,.mp3,.wav,.webm" onChange={(e) => importer(e.target.files?.[0])} />
        <FieldDescription>50 Mo maximum</FieldDescription>
      </Field>
    </div>
  );
}
