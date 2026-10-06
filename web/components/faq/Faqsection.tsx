"use client";

import { useEffect, useRef, useState } from "react";
import { Search, Plus, Minus, ArrowRight } from "lucide-react";
import Reveal from "@/components/animation/Reveal";
import SearchPreload from "@/components/search/SearchPreload";
// Même bannière que sur la page d'accueil. Adapte ce chemin à l'emplacement réel du composant.
import HeroTitle from "@/components/sevices/HeroTitle";

type FaqCategory = "usagers" | "agents" | "frais" | "suivi";

type FaqItem = {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
};

const TABS: { id: FaqCategory; label: string }[] = [
  { id: "usagers", label: "Pour les usagers" },
  { id: "agents", label: "Pour les agents" },
  { id: "frais", label: "Frais & Délais" },
  { id: "suivi", label: "Suivi & Documents" },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "npi",
    category: "usagers",
    question: "Qu'est-ce que le NPI et pourquoi m'est-il demandé ?",
    answer:
      "Le Numéro Personnel d'Identification est votre identifiant unique. Il permet de retrouver votre dossier, d'éviter les doublons et de sécuriser chaque démarche effectuée en votre nom.",
  },
  {
    id: "communes",
    category: "usagers",
    question: "Quelles communes sont couvertes ?",
    answer:
      "Les démarches sont accessibles depuis les communes couvertes par la plateforme, dont Cotonou, Abomey-Calavi, Porto-Novo, Parakou, Ouidah et Bohicon. La couverture s'étend progressivement.",
  },
  {
    id: "depot-demande",
    category: "usagers",
    question: "Comment déposer une demande ?",
    answer:
      "Connectez-vous à votre espace usager, choisissez le type de démarche, remplissez le formulaire, joignez les pièces justificatives demandées puis soumettez votre dossier.",
  },
  {
    id: "pieces",
    category: "usagers",
    question: "Quelles pièces dois-je fournir ?",
    answer:
      "La liste des pièces dépend du type de demande. Elle s'affiche avant la soumission, avec les pièces obligatoires et facultatives, ainsi que les formats de fichier acceptés.",
  },
  {
    id: "modifier-demande",
    category: "usagers",
    question: "Puis-je modifier ou annuler une demande ?",
    answer:
      "Tant qu'elle est en brouillon, vous pouvez la modifier librement. Une fois soumise, vous pouvez l'annuler tant qu'elle n'a pas été prise en charge par un agent. Elle reste alors visible dans votre historique avec le statut annulée.",
  },
  {
    id: "plusieurs-demandes",
    category: "usagers",
    question: "Puis-je déposer plusieurs demandes du même type ?",
    answer:
      "Une seule demande ouverte à la fois par type de démarche. Vous pouvez en déposer une nouvelle dès que la précédente est traitée, rejetée ou annulée.",
  },
  {
    id: "complement",
    category: "usagers",
    question: "Que faire si un complément d'information m'est demandé ?",
    answer:
      "Votre demande passe au statut « complément requis ». Ajoutez les pièces ou informations demandées depuis votre espace : le traitement reprend dès que vous les avez transmises.",
  },
  {
    id: "rejet",
    category: "usagers",
    question: "Que se passe-t-il si ma demande est rejetée ?",
    answer:
      "Le motif du rejet est indiqué dans votre dossier. Vous pouvez corriger le problème signalé et déposer une nouvelle demande.",
  },
  {
    id: "acces-agent",
    category: "agents",
    question: "Comment un agent obtient-il un accès ?",
    answer:
      "Les comptes agents sont créés par un administrateur, avec un matricule et un rattachement à un service. Un agent ne peut pas s'inscrire lui-même.",
  },
  {
    id: "assignation",
    category: "agents",
    question: "Comment les demandes sont-elles attribuées ?",
    answer:
      "Les demandes soumises arrivent dans la file de traitement de leur service. Un administrateur ou un agent habilité les assigne, puis elles passent au statut en cours.",
  },
  {
    id: "transitions",
    category: "agents",
    question: "Un statut peut-il être modifié librement ?",
    answer:
      "Non, seules les transitions prévues par le workflow sont autorisées, par exemple soumise puis en cours, puis traitée ou rejetée. Chaque changement est enregistré dans l'historique avec son auteur.",
  },
  {
    id: "frais-demarches",
    category: "frais",
    question: "Les démarches sont-elles payantes ?",
    answer:
      "Cela dépend du type de démarche. Les frais éventuels et le délai de traitement sont affichés avant la soumission de votre demande.",
  },
  {
    id: "delais",
    category: "frais",
    question: "Quel est le délai de traitement d'une demande ?",
    answer:
      "Chaque type de démarche a un délai indicatif, affiché lors du dépôt. Si ce délai est dépassé, la demande est signalée aux administrateurs pour être traitée en priorité.",
  },
  {
    id: "suivi-demande",
    category: "suivi",
    question: "Comment suivre l'avancement de ma demande ?",
    answer:
      "Depuis votre tableau de bord, vous voyez le statut actuel et l'historique complet des étapes, avec les dates et les commentaires éventuels des agents.",
  },
  {
    id: "documents",
    category: "suivi",
    question: "Où retrouver mes documents et mes échanges ?",
    answer:
      "Vos pièces jointes et les messages échangés avec l'agent restent accessibles dans le dossier de chaque demande. Les notes internes des agents ne vous sont pas visibles.",
  },
];

/**
 * Le composant Reveal (fade + slide au scroll) est importé depuis
 * "./Reveal" — voir ce fichier pour l'implémentation.
 */

export default function FaqSection() {
  const [activeTab, setActiveTab] = useState<FaqCategory>("usagers");
  const [openId, setOpenId] = useState<string | null>("npi");
  const [query, setQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const preloadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSearchChange = (value: string) => {
    setQuery(value);
    setIsSearching(false);

    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    if (preloadTimerRef.current) {
      clearTimeout(preloadTimerRef.current);
    }

    searchTimerRef.current = setTimeout(() => {
      setIsSearching(true);
      preloadTimerRef.current = setTimeout(() => {
        setIsSearching(false);
      }, 650);
    }, 350);
  };

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handleSearchChange(query);
  };

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
      if (preloadTimerRef.current) {
        clearTimeout(preloadTimerRef.current);
      }
    };
  }, []);

  const visibleItems = FAQ_ITEMS.filter((item) => {
    const matchesTab = item.category === activeTab;
    const matchesQuery =
      query.trim() === "" ||
      item.question.toLowerCase().includes(query.trim().toLowerCase());
    return matchesTab && matchesQuery;
  });

  return (
    <section className="w-full bg-white">
      {/* Titre de la page conservé pour l'accessibilité et le référencement, non affiché */}
      <h1 className="sr-only">Questions fréquentes</h1>

      {/* Hero : même bannière slider que la page d'accueil (inclut l'espace de la navbar fixe) */}
      <HeroTitle />

      <div
        className="section-search sticky top-[64px] z-30 mt-0 w-full border-y border-[#dcebe3] bg-[#f7fbf9] shadow-none lg:top-[74px]"
        style={{ paddingTop: 24, paddingBottom: 24 }}
      >
        {/* search-bar-content — animé séparément du wrapper sticky pour ne pas casser le "sticky" */}
        <Reveal className="search-bar-content mx-auto flex w-full max-w-[1728px] items-center justify-center px-4 sm:px-8 lg:px-[150px]">
          {/* search-input */}
          <form
            onSubmit={handleSearchSubmit}
            className="search-input flex h-[44px] w-full max-w-[420px] items-center justify-between rounded-[100px] border border-[#dcebe3] bg-white px-[4px] py-[3px] shadow-none md:h-[48px] md:w-[680px] md:max-w-[680px]"
          >
            {/* search-block */}
            <div className="search-block flex h-[20px] w-full items-center gap-[8px] pl-[14px] lg:pl-[20px]">
              <Search className="size-[16px] shrink-0 text-[#7f968b]" />
              <input
                value={query}
                onChange={(e) => handleSearchChange(e.target.value)}
                type="text"
                placeholder="Rechercher par démarche, statut, mot clé..."
                className="h-full w-full bg-transparent text-[13px] text-[#1b2a33] placeholder:text-[#7f968b] outline-none  focus:shadow-none focus:border-none"
              />
            </div>

            <button
              type="submit"
              aria-label="Rechercher"
              className="flex size-[36px] shrink-0 items-center justify-center rounded-full bg-[#006b3f] hover:bg-[#005c37] lg:size-[40px]"
            >
              <Search className="size-[14px] text-white lg:size-[16px]" />
            </button>
          </form>
        </Reveal>
      </div>

      {isSearching && <SearchPreload message="Recherche dans la FAQ..." />}

      {/* Onglets + accordéon */}
      <div className="mx-auto flex w-full max-w-[1000px] flex-col items-center px-4 pb-[48px] sm:px-8">
        {/* Onglets — toujours sur une seule ligne, défilement horizontal si ça déborde */}
        <Reveal className="mt-[48px] w-full overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
          <div
            className="flex w-max items-center gap-[10px] px-4 sm:justify-center sm:w-full"
            style={{ scrollbarWidth: "none" }}
          >
            {TABS.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setOpenId(null);
                  }}
                  className={`h-[42px] shrink-0 cursor-pointer rounded-full px-[20px] text-[14px] font-medium tracking-[-0.2px] transition-colors ${
                    isActive
                      ? "bg-brand-purple text-white"
                      : "bg-white text-[#40525b] ring-1 ring-inset ring-[#dcebe3] hover:bg-[#f7fbf9]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Liste accordéon — révélée au scroll, en cascade, puis réponse animée en fade + slide up à l'ouverture */}
        <div className="mt-[32px] flex w-full flex-col gap-[12px]">
          {visibleItems.map((item, index) => {
            const isOpen = item.id === openId;
            return (
              <Reveal
                key={item.id}
                delay={Math.min(index, 6) * 70}
                className="w-full"
              >
                <div className="w-full rounded-[16px] bg-[#eef6f1] px-[20px] py-[18px] sm:px-[24px]">
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-[16px] text-left"
                  >
                    <span className="text-[15px] font-medium tracking-[-0.2px] text-[#1b2a33] sm:text-[16px]">
                      {item.question}
                    </span>
                    <span className="flex size-[28px] shrink-0 items-center justify-center rounded-full bg-brand-purple sm:bg-[#1b2a33]">
                      {isOpen ? (
                        <Minus className="size-[14px] text-white" />
                      ) : (
                        <Plus className="size-[14px] text-white" />
                      )}
                    </span>
                  </button>

                  {/* Hauteur animée via grid-template-rows (0fr -> 1fr) */}
                  <div
                    className="grid transition-[grid-template-rows] duration-300 ease-in-out"
                    style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                  >
                    <div className="overflow-hidden">
                      {/* Fade + slide up du texte, légèrement décalé pour rester visible pendant l'ouverture */}
                      <p
                        className={`pt-[12px] text-[13px] leading-[1.55] text-[#5b6b73] transition-all duration-500 ease-out sm:text-[14px] ${
                          isOpen
                            ? "translate-y-0 opacity-100 delay-100"
                            : "translate-y-3 opacity-0 delay-0"
                        }`}
                      >
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}

          {visibleItems.length === 0 && (
            <div className="rounded-[18px] border border-[#dcebe3] bg-[#f7fbf9] px-6 py-12 text-center">
              <h2 className="font-sans text-[22px] font-semibold tracking-[-0.6px] text-[#1b2a33]">
                Aucune question trouvée
              </h2>
              <p className="mx-auto mt-3 max-w-[420px] font-sans text-[14px] leading-[1.5] text-[#5b6b73]">
                Essayez un autre mot-clé ou réinitialisez votre recherche pour
                retrouver toutes les questions fréquentes.
              </p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mx-auto mt-6 flex h-[46px] w-fit items-center justify-center gap-2 rounded-full bg-[#006b3f] pb-1 pl-5 pr-2 pt-1 font-sans text-[15px] font-semibold tracking-[-0.3px] text-white"
              >
                Réinitialiser la recherche
                <span className="flex size-[24px] shrink-0 items-center justify-center rounded-full bg-white">
                  <ArrowRight className="size-3 text-[#1b2a33]" />
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
