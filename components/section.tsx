type Props = { title: string; meta?: string; children: React.ReactNode };

export function Section({ title, meta, children }: Props) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-xl font-bold">{title}</h2>
        {meta && <p className="font-mono text-xs text-muted-foreground">{meta}</p>}
      </div>
      {children}
    </section>
  );
}

/** Two blocks side by side on a computer, stacked on a phone. */
export function Columns({ children }: { children: React.ReactNode }) {
  return <div className="grid items-start gap-8 md:grid-cols-2">{children}</div>;
}
