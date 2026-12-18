import { redirect } from "next/navigation";
import { ChoiceField } from "@/components/choice-field";
import { BackLink, PageHeader } from "@/components/page-header";
import { Columns, Section } from "@/components/section";
import { SubmitButton } from "@/components/submit-button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CONTRATS, db, POSTES } from "@/lib/db";

const CV_MAX = 10 * 1024 * 1024;

async function creer(form: FormData) {
  "use server";
  const txt = (k: string) => String(form.get(k) ?? "").trim();
  const prenom = txt("prenom");
  const nom = txt("nom");
  const poste = txt("poste");
  const contrat = txt("contrat");
  if (!prenom || !nom) throw new Error("Prénom et nom obligatoires");
  if (!Object.hasOwn(POSTES, poste)) throw new Error("Poste invalide");
  if (!Object.hasOwn(CONTRATS, contrat)) throw new Error("Contrat invalide");

  const supabase = db();
  let cv_path: string | null = null;
  const cv = form.get("cv");
  if (cv instanceof File && cv.size > 0) {
    if (cv.size > CV_MAX) throw new Error("CV trop lourd (10 Mo max)");
    const ext = cv.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "pdf";
    cv_path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("cv").upload(cv_path, cv, { contentType: cv.type || undefined });
    if (error) throw new Error(`Envoi du CV impossible : ${error.message}`);
  }

  const { data, error } = await supabase
    .from("candidats")
    .insert({
      prenom,
      nom,
      telephone: txt("telephone") || null,
      email: txt("email") || null,
      poste,
      contrat,
      notes_rh: txt("notes_rh") || null,
      cv_path,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  redirect(`/candidats/${data.id}`);
}

export default function Nouveau() {
  return (
    <div className="flex flex-col gap-2">
      <BackLink href="/">Candidats</BackLink>
      <form action={creer}>
        <div className="flex flex-col gap-8">
          <PageHeader title="Nouveau candidat" meta="À remplir par les RH après l'appel" />
          <Columns>
            <Section title="Coordonnées">
              <FieldGroup>
                <div className="grid grid-cols-2 gap-4">
                  <Field>
                    <FieldLabel htmlFor="prenom">Prénom</FieldLabel>
                    <Input id="prenom" name="prenom" required autoComplete="off" />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="nom">Nom</FieldLabel>
                    <Input id="nom" name="nom" required autoComplete="off" />
                  </Field>
                </div>
                <Field>
                  <FieldLabel htmlFor="telephone">Téléphone</FieldLabel>
                  <Input id="telephone" name="telephone" type="tel" autoComplete="off" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input id="email" name="email" type="email" autoComplete="off" />
                </Field>
              </FieldGroup>
            </Section>
            <Section title="Profil">
              <FieldGroup>
                <ChoiceField name="poste" legend="Poste visé" options={POSTES} />
                <ChoiceField name="contrat" legend="Contrat" options={CONTRATS} />
                <Field>
                  <FieldLabel htmlFor="cv">CV</FieldLabel>
                  <Input id="cv" name="cv" type="file" accept=".pdf,.doc,.docx,image/*" />
                  <FieldDescription>PDF, Word ou photo, 10 Mo maximum</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="notes_rh">Notes sur le profil</FieldLabel>
                  <Textarea id="notes_rh" name="notes_rh" />
                </Field>
                <SubmitButton pendingLabel="Création en cours">Créer la fiche</SubmitButton>
              </FieldGroup>
            </Section>
          </Columns>
        </div>
      </form>
    </div>
  );
}
