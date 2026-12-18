import { Message } from "@/components/message";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Message title="Page introuvable" description="Cette fiche n'existe pas ou n'existe plus">
      <Button asChild>
        <a href="/">Voir les candidats</a>
      </Button>
    </Message>
  );
}
