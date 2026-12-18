import { sortir } from "@/app/connexion/actions";
import { Button } from "@/components/ui/button";
import { ROLES, type Role } from "@/lib/session";

export function AppShell({ role, children }: { role: Role | null; children: React.ReactNode }) {
  return (
    <>
      <header className="border-b bg-card">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-stretch justify-between md:px-4">
          <a href="/" className="flex items-stretch">
            <span className="flex items-center bg-primary px-4 text-xl font-bold text-primary-foreground">Fuga</span>
            <span className="flex items-center px-4 font-mono text-sm text-primary">{role ? ROLES[role] : "Recrutement"}</span>
          </a>
          {role && (
            <form action={sortir} className="flex items-center pr-2 md:pr-0">
              <Button type="submit" variant="ghost">
                Changer d'accès
              </Button>
            </form>
          )}
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl px-4 pt-6 pb-16">{children}</main>
    </>
  );
}
