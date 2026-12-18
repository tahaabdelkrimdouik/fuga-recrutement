import { ArrowLeft } from "lucide-react";

export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} className="-mt-3 flex h-11 w-fit items-center gap-2 font-mono text-sm text-primary hover:text-foreground">
      <ArrowLeft aria-hidden className="size-4" />
      {children}
    </a>
  );
}

type Props = { title: string; meta?: string; action?: React.ReactNode };

export function PageHeader({ title, meta, action }: Props) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">{title}</h1>
        {action}
      </div>
      {meta && <p className="text-muted-foreground">{meta}</p>}
    </div>
  );
}
