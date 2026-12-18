export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b bg-card">
        <a href="/" className="mx-auto flex h-14 w-full max-w-5xl items-stretch md:px-4">
          <span className="flex items-center bg-primary px-4 text-xl font-bold text-primary-foreground">Fuga</span>
          <span className="flex items-center px-4 font-mono text-sm text-primary">Recrutement</span>
        </a>
      </header>
      <main className="mx-auto w-full max-w-5xl px-4 pt-6 pb-16">{children}</main>
    </>
  );
}
