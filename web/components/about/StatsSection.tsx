import { House, Ruler, UserPlus, Users } from "lucide-react";
import Reveal from "@/components/animation/Reveal";

const stats = [
  {
    value: "2500+",
    label: "Répétiteurs Qualifiés",
    icon: UserPlus,
  },
  {
    value: "6000+",
    label: "Élèves Accompagnés",
    icon: Users,
  },
  {
    value: "06",
    label: "Matières Clés Couvertes",
    icon: Ruler,
  },
  {
    value: "40",
    label: "Villes Desservies",
    icon: House,
  },
];

export default function StatsSection() {
  return (
    <section className="bg-white px-4 pt-[72px] md:px-8 md:pt-[96px] lg:px-[150px]">
      <Reveal delay={100} className="w-full">
        <div className="mx-auto max-w-[1225px] rounded-[20px] bg-[#f0e3ff] px-5 py-[34px] md:rounded-[28px] md:px-8 md:py-[42px] lg:rounded-[30px] lg:px-[72px] lg:py-[52px]">
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-4 md:gap-x-8">
            {stats.map(({ value, label, icon: Icon }) => (
              <div
                key={label}
                className="flex flex-col items-center justify-center text-center"
              >
                <Icon
                  className="size-[24px] text-brand-purple md:size-[30px] lg:size-[34px]"
                  strokeWidth={2.2}
                />
                <p className="mt-[15px] font-sans text-[22px] font-semibold leading-none tracking-[-0.55px] text-brand-purple md:text-[30px] lg:text-[36px]">
                  {value}
                </p>
                <span className="mt-[10px] font-sans text-[10px] font-medium leading-[1.35] tracking-[-0.2px] text-[#555555] md:text-[12px] lg:text-[13px]">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
