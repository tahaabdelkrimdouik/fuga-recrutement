"use client";

import { Message } from "@/components/message";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Message title="Cette action n'a pas marché" description="Vérifie ta connexion, puis réessaie">
      <Button onClick={reset}>Réessayer</Button>
    </Message>
  );
}
