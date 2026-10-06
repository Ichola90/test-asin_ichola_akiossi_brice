import Image from "next/image";
import Reveal from "@/components/animation/Reveal";

const teamMembers = [
  {
    name: "Marc Alihonou",
    role: "Co-fondateur & CEO",
    image: "/images/hero/tutor.jpg",
    objectPosition: "50% 24%",
    description:
      "Passionné d'impact social et d'edtech, Marc pilote la vision stratégique d'AlloMonRep afin de connecter efficacement chaque famille aux meilleurs tuteurs.",
  },
  {
    name: "Dr. Sandrine Toko",
    role: "Directrice pédagogique",
    image: "/images/hero/img3.jpg",
    objectPosition: "52% 38%",
    description:
      "Docteure en sciences de l'éducation, Sandrine valide la méthodologie d'apprentissage et conçoit les tests rigoureux de sélection des tuteurs.",
  },
  {
    name: "Gildas Houndji",
    role: "Responsable technique",
    image: "/images/creation-application-web-html-css-php-javascript-js-mysql-661ac38f8979a.webp",
    objectPosition: "50% 42%",
    description:
      "Architecte logiciel dévoué, Gildas s'assure que la plateforme AlloMonRep soit fluide, sécurisée et accessible à tout moment.",
  },
  {
    name: "Chantal Lawson",
    role: "Responsable communauté",
    image: "/images/hero/img4.jpg",
    objectPosition: "50% 24%",
    description:
      "Le pont entre nos familles et nos répétiteurs. Chantal gère la charte qualité, l'accueil chaleureux et le suivi personnalisé de chaque élève.",
  },
  {
    name: "Amour Sossou",
    role: "Responsable marketing",
    image: "/images/about.jpg",
    objectPosition: "50% 35%",
    description:
      "Expert en communication digitale, Amour partage l'aventure d'AlloMonRep avec le public et fait rayonner nos réussites académiques.",
  },
  {
    name: "Lydia Bio",
    role: "Designer produit",
    image: "/images/teacher4.jpg",
    objectPosition: "50% 22%",
    description:
      "Lydia conçoit l'expérience utilisateur des espaces parents et répétiteurs pour simplifier le suivi scolaire d'un simple clic.",
  },
];

export default function Idee() {
  return (
    <section className="bg-white px-4 pb-[72px] pt-[36px] md:px-8 md:pb-[96px] md:pt-[52px] lg:px-[150px]">
      <Reveal delay={100} className="w-full">
        <div className="mx-auto max-w-[1050px] text-center">
         
          <p className="mx-auto mt-[14px] max-w-[610px] font-sans text-[13px] leading-[1.65] tracking-[-0.3px] text-[#626262] md:text-[16px] md:tracking-[-0.4px]">
            Une équipe pluridisciplinaire et engagée au service de la réussite
            scolaire de votre enfant.
          </p>
        </div>
      </Reveal>

      <Reveal delay={120} className="w-full">
        <div className="mx-auto mt-[52px] grid max-w-[1050px] grid-cols-1 gap-[22px] sm:grid-cols-2 lg:mt-[64px] lg:grid-cols-3 lg:gap-x-[28px] lg:gap-y-[30px]">
          {teamMembers.map((member) => (
            <article
              key={member.name}
              className="rounded-[12px] border border-[#dedede] bg-[#fbfbfb] p-[10px] text-left md:rounded-[14px] md:p-[12px]"
            >
              <div className="relative h-[184px] overflow-hidden rounded-[9px] bg-[#e9e9e9] sm:h-[156px] lg:h-[174px]">
                <Image
                  src={member.image}
                  alt={`Portrait de ${member.name}`}
                  fill
                  sizes="(min-width: 1024px) 330px, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                  style={{ objectPosition: member.objectPosition }}
                />
              </div>

              <div className="px-[2px] pb-[4px] pt-[16px]">
                <h3 className="font-heading text-[18px] font-semibold leading-none tracking-[-0.35px] text-[#202020] md:text-[20px] md:tracking-[-0.45px]">
                  {member.name}
                </h3>
                <p className="mt-[8px] font-sans text-[11px] font-semibold uppercase leading-none tracking-[0.02em] text-brand-purple md:text-[12px]">
                  {member.role}
                </p>
                <p className="mt-[14px] font-sans text-[12px] leading-[1.45] tracking-[-0.22px] text-[#626262] md:text-[13px] md:tracking-[-0.28px]">
                  {member.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
