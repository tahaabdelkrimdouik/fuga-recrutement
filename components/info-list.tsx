/** Label and value pairs, one per line. An empty value reads "Non renseigné". */
export function InfoList({ items }: { items: { label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="divide-y border bg-card">
      {items.map(({ label, value }) => (
        <div key={label} className="flex min-h-11 items-center gap-4 px-4 py-2">
          <dt className="w-20 shrink-0 font-mono text-xs text-muted-foreground">{label}</dt>
          <dd className="min-w-0 flex-1 wrap-anywhere">{value || <span className="text-muted-foreground">Non renseigné</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

export function TextLink({ children, ...props }: Omit<React.ComponentProps<"a">, "className" | "style">) {
  return (
    <a {...props} className="-my-2 flex min-h-11 items-center font-medium text-primary hover:underline">
      {children}
    </a>
  );
}

export function Note({ children }: { children: React.ReactNode }) {
  return <p className="border bg-card p-4 whitespace-pre-wrap">{children}</p>;
}
