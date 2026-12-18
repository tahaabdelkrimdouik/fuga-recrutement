import { LoginForm } from "@/components/login-form";
import { PageHeader } from "@/components/page-header";
import { Columns } from "@/components/section";

export const dynamic = "force-dynamic";

export default function Connexion() {
  return (
    <Columns>
      <div className="flex flex-col gap-8">
        <PageHeader title="Connexion" meta="Un code pour les RH, un autre pour l'équipe du restaurant" />
        <LoginForm />
      </div>
    </Columns>
  );
}
