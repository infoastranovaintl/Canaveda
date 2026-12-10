import { Sprout, Microscope, Settings2, Spline, FlaskConical, ShieldCheck, FileBadge, Factory, Rocket, Globe } from "lucide-react";

const steps = [
  { icon: Sprout, label: "Raw Fiber" },
  { icon: Microscope, label: "Research & Characterization" },
  { icon: Settings2, label: "Processing & Formulation" },
  { icon: Spline, label: "Material / Yarn Development" },
  { icon: FlaskConical, label: "Prototyping" },
  { icon: ShieldCheck, label: "Testing & Validation" },
  { icon: FileBadge, label: "IP & Patents" },
  { icon: Factory, label: "Pilot Production" },
  { icon: Globe, label: "Commercialization & Global Licensing" },
];

export function Pipeline() {
  return (
    <section className="section-pad bg-cream">
      <div className="container-shell">
        <div className="max-w-3xl">
          <h2 className="section-title">Our Innovation Pipeline.</h2>
          <p className="section-lead">From raw regenerative fiber to market-ready solutions, Canaveda follows a structured path that connects research, development, validation and commercialization.</p>
        </div>

        <div className="mt-14 overflow-x-auto pb-4">
          <div className="min-w-[980px] grid grid-cols-9 gap-0">
            {steps.map((s, i) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="relative flex flex-col items-center text-center px-2">
                  {i < steps.length - 1 && (
                    <div className="absolute top-7 left-[50%] w-full h-px bg-beige/80" aria-hidden />
                  )}
                  <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full bg-offwhite border border-beige text-forest">
                    <Icon size={24} strokeWidth={1.4} />
                  </div>
                  <span className="mt-4 font-heading text-[0.68rem] font-semibold tracking-[0.08em] uppercase text-natural">Step {i + 1}</span>
                  <p className="mt-2 text-[0.8rem] leading-5 text-ink/80 font-medium">{s.label}</p>
                </div>
              );
            })}
          </div>
        </div>

        <p className="mt-8 text-sm text-ink/55 md:hidden">Scroll horizontally to view the full pipeline.</p>
      </div>
    </section>
  );
}

