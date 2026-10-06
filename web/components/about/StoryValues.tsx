import Image from "next/image";
import { BookOpen, Check, Map, User } from "lucide-react";
import Reveal from "@/components/animation/Reveal";
import { cn } from "@/lib/utils";

const values = [
  {
    title: "Confiance absolue",
    description:
      "Tous les tuteurs sont recrutés sur test rigoureux de niveau et vérification systématique de casier judiciaire.",
    icon: Check,
  },
  {
    title: "Qualité pédagogique",
    description:
      "Des bilans de progression réguliers envoyés aux parents pour piloter l'évolution académique.",
    icon: BookOpen,
  },
  {
    title: "Accessibilité",
    description:
      "Des tarifs transparents et compétitifs pour démocratiser le soutien scolaire d'élite au Bénin.",
    icon: Map,
  },
  {
    title: "Transparence",
    description:
      "Aucun frais caché. Les notes et évaluations sont accessibles d'un simple clic sur votre espace personnel.",
    icon: User,
  },
];

export default function StoryValues() {
  return (
    <section className="bg-white px-4 pb-0 pt-[28px] md:px-8 md:pt-[42px] lg:px-[150px]">
      <Reveal delay={100} className="w-full">
        <div className="mx-auto max-w-[1050px] text-center">
          <h2 className="font-heading text-[25px] font-semibold leading-[1.1] tracking-[-0.6px] text-black md:text-[36px] md:tracking-[-0.9px]">
            Comment tout a commencé
          </h2>
          <p className="mx-auto mt-[14px] max-w-[820px] font-sans text-[13px] leading-[1.7] tracking-[-0.3px] text-[#626262] md:text-[15px] md:tracking-[-0.38px]">
            En observant les difficultés récurrentes des parents béninois pour
            trouver des répétiteurs de confiance, compétents et assidus, nous
            avons fondé AlloMonRépétiteur en 2024. Aujourd&apos;hui, nous
            connectons des centaines de familles avec des professionnels
            passionnés d&apos;éducation, contribuant chaque jour à
            l&apos;amélioration du niveau d&apos;excellence académique.
          </p>
        </div>
      </Reveal>

      <Reveal delay={120} className="w-full">
        <div className="relative mx-auto mt-[44px] h-[230px] max-w-[1050px] overflow-hidden rounded-[16px] bg-[#e9e9e9] md:mt-[58px] md:h-[330px] md:rounded-[20px]">
          <Image
            src="/images/about.jpg"
            alt="Élève accompagné avec le sourire"
            fill
            sizes="(min-width: 1024px) 1050px, 100vw"
            className="object-cover"
          />
        </div>
      </Reveal>

      <Reveal delay={140} className="w-full">
        <div className="mx-auto mt-[72px] max-w-[1050px] md:mt-[96px]">
          <div className="grid gap-[22px] md:grid-cols-[0.95fr_1.05fr] md:items-start md:gap-[72px]">
            <h2 className="font-heading text-[25px] font-medium leading-[1.08] tracking-[-0.6px] text-black md:text-[34px] md:tracking-[-0.85px]">
              Les valeurs fondamentales de notre mission
            </h2>
            <p className="max-w-[430px] font-sans text-[13px] leading-[1.7] tracking-[-0.3px] text-[#626262] md:text-[15px] md:tracking-[-0.38px]">
              Ce qui nous guide au quotidien pour offrir à votre enfant un
              environnement d&apos;apprentissage d&apos;élite.
            </p>
          </div>

          <div className="mt-[32px] grid grid-cols-1 gap-[16px] sm:grid-cols-2 lg:mt-[42px] lg:grid-cols-4 lg:gap-[20px]">
            {values.map(({ title, description, icon: Icon }, index) => (
              <article
                key={title}
                className={cn(
                  "min-h-[156px] rounded-[12px] border border-[#dedede] bg-[#fbfbfb] px-[20px] py-[18px]",
                  index === 1 && "lg:mt-[16px]",
                  index === 3 && "lg:mt-[16px]",
                )}
              >
                <div className="flex size-[30px] items-center justify-center rounded-[7px] bg-black text-white">
                  <Icon className="size-[14px]" strokeWidth={2.4} />
                </div>
                <h3 className="mt-[22px] font-heading text-[13px] font-medium leading-tight tracking-[-0.25px] text-[#171717] md:text-[14px]">
                  {title}
                </h3>
                <p className="mt-[12px] font-sans text-[11px] leading-[1.45] tracking-[-0.18px] text-[#626262] md:text-[12px]">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
