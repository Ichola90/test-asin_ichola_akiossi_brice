import type { Metadata } from "next";

import OffersContent from "@/components/sevices/OffersContent";

export const metadata: Metadata = {
  title: "Démarches administratives",
  description:
    "Trouvez la démarche dont vous avez besoin et déposez votre demande en ligne.",
};

export default function ServicesPage() {
  return (
    <main>
      <OffersContent />
    </main>
  );
}
