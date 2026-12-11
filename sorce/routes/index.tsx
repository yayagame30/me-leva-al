import { createFileRoute } from "@tanstack/react-router";

import { DriverForm } from "@/components/home/driver-form";
import { Hero } from "@/components/home/hero";
import { Benefits, HowItWorks } from "@/components/home/info-sections";
import { RouteSearch } from "@/components/home/route-search";
import { SiteFooter, SiteHeader } from "@/components/site-header";

const title = "Me Leva Ali | Caronas para o trabalho";
const description = "Me Leva Ali: encontre e ofereça caronas recorrentes para o trabalho.";

// Sem og:image: a hospedagem injeta a prévia social do projeto.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <Hero />
        <Benefits />
        <HowItWorks />
        <RouteSearch />
        <DriverForm />
      </main>
      <SiteFooter />
    </div>
  );
}
