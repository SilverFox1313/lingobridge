import { Award, Compass, Laptop, Users } from 'lucide-react';
import { ScrollReveal, type StaggerIndex } from '@/components/ScrollReveal';

const STEPS = [
  {
    number: '01.',
    title: 'Nos cuentas tu objetivo',
    description:
      'Completa el formulario con tu nivel estimado, tu meta (trabajo, viajes, entrevistas o fluidez diaria) y los horarios que te funcionan.',
    surface: 'bg-[#F6F7F8]',
    iconBg: 'bg-white text-[#111111]',
    icon: Compass,
  },
  {
    number: '02.',
    title: 'Te asignamos tu profesor ideal',
    description:
      'Revisamos tu perfil y te conectamos con un tutor freelance verificado cuyo estilo de enseñanza y disponibilidad encajan con tu agenda.',
    surface: 'bg-[#EFEAFE]',
    iconBg: 'bg-white text-[#252263]',
    icon: Users,
  },
  {
    number: '03.',
    title: 'Empiezas a practicar desde tu portal',
    description:
      'Ingresas a tus sesiones 1 a 1 con el mismo profesor cada semana, llevas registro de tus clases y ves tu avance mensual en un solo lugar.',
    surface: 'bg-[#FDEFE4]',
    iconBg: 'bg-white text-[#F45B35]',
    icon: Laptop,
  },
];

export function HowItWorksSection() {
  return (
    <section id="como-funciona" className="scroll-mt-[108px] sm:scroll-mt-20 bg-white py-20 md:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <ScrollReveal>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center rounded-full bg-[#FDEFE4] px-4 py-1.5 text-xs font-semibold text-[#F45B35]">
                ¿Por qué elegirnos?
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#111111] md:text-5xl whitespace-nowrap">
                Habla con{' '}
                <span className="text-[#F45B35]">fluidez</span>
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#5B616E]">
                Tres pasos simples para empezar tus clases particulares de inglés
                con un profesor dedicado, sin procesos complicados ni contratos
                largos.
              </p>
            </div>

            {/* Indigo line-art medal accent */}
            <div
              aria-hidden="true"
              className="hidden sm:flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-[#252263]/30 text-[#252263] rotate-6 transition-transform duration-500 ease-out hover:rotate-12"
            >
              <Award className="h-10 w-10 stroke-[1.5]" />
            </div>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map(
            ({ number, title, description, surface, iconBg, icon: Icon }, index) => (
              <ScrollReveal
                key={number}
                staggerIndex={index as StaggerIndex}
                className="flex"
              >
                <article
                  className={`soft-card-shadow flex w-full flex-col justify-between rounded-3xl p-8 transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_24px_50px_-20px_rgba(17,17,17,0.16)] motion-reduce:transition-none ${surface}`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-[0_8px_20px_-8px_rgba(17,17,17,0.12)] ${iconBg}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="font-display text-sm font-bold text-[#111111]/45 tabular-nums">
                        {number}
                      </span>
                    </div>

                    <h3 className="mt-6 font-display text-xl font-bold tracking-tight text-[#111111]">
                      {title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#5B616E]">
                      {description}
                    </p>
                  </div>
                </article>
              </ScrollReveal>
            )
          )}
        </div>
      </div>
    </section>
  );
}
