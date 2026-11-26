import Link from "next/link";
import Image from "next/image";
import LeadForm from "./leadForm/LeadForm";

export default function HeroSection() {
  return (
    <section
      className="relative bg-[#005FB9] overflow-hidden"
      aria-labelledby="hero-heading"
    >
      {/* Background decorative elements */}
      <div
        className="absolute inset-0 opacity-10"
        aria-hidden="true"
      >
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white" />
        <div className="absolute -bottom-32 -left-16 w-80 h-80 rounded-full bg-white" />
        <div className="absolute top-1/2 left-1/3 w-64 h-64 rounded-full bg-[#FBFB2F]" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        <div className="grid md:grid-cols-[1fr_1.15fr] gap-10 lg:gap-12 items-center">
          {/* Text content */}
          <div className="text-white">
            {/* BB partnership badge */}
            <div className="inline-flex items-center gap-3 bg-[#003F7A]/70 backdrop-blur-sm rounded-2xl py-2 pl-2 pr-4 border border-white/20 mb-6">
              <div className="w-9 h-9 rounded-lg bg-[#FBFB2F] flex items-center justify-center shrink-0 p-1.5">
                <Image
                  src="/images/logos/banco-brasil-logo-curta.svg"
                  alt=""
                  width={24}
                  height={24}
                />
              </div>
              <p className="text-sm leading-tight">
                <span className="block text-[#FBFB2F] text-[10px] font-bold uppercase tracking-widest">Parceria exclusiva</span>
                <span className="font-bold">Banco do Brasil</span>
              </p>
            </div>

            <h1
              id="hero-heading"
              className="text-3xl sm:text-3xl lg:text-4xl font-black leading-[1.15] tracking-tight mb-6"
            >
              Fez a consulta do seu procedimento estético, mas{" "}
              <span className="text-[#FBFB2F]">o orçamento pesou no bolso?</span>
            </h1>

            <p className="text-lg sm:text-xl text-blue-100 leading-relaxed mb-8 max-w-lg">
              A SaúdeCash te ajuda a realizar agora, com{" "}
              <strong className="text-white">atendimento consultivo</strong> e
              clínicas credenciadas.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 max-w-md">
              {[
                { value: "R$ 100k", label: "Financiamento" },
                { value: "60x", label: "Parcelas" },
                { value: "100%", label: "Humanizado" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center border border-white/20"
                >
                  <p className="text-xl font-black text-[#FBFB2F]">{stat.value}</p>
                  <p className="text-xs text-blue-100 font-medium mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>

            <Link
              href="#como-funciona"
              className="hidden md:inline-flex items-center gap-2 mt-8 text-white/90 hover:text-white font-semibold text-sm transition-colors"
            >
              Entenda como funciona
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </Link>
          </div>

          {/* Hero form */}
          <div id="formulario-final" className="relative w-full max-w-xl mx-auto md:mr-0 scroll-mt-24">
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
              <div className="bg-[#FBFB2F] px-6 py-4">
                <p className="text-[#003F7A] font-black text-lg leading-tight">
                  Fale com um especialista
                </p>
                <p className="text-[#003F7A]/80 text-sm font-medium">
                  Rápido, gratuito e sem compromisso.
                </p>
              </div>
              <div className="p-5 sm:p-7">
                <LeadForm />
              </div>
            </div>
            <p className="mt-4 text-center text-xs text-blue-200">
              Sem consulta de CPF. Seus dados são protegidos.
            </p>
          </div>
        </div>

        <p className="mt-8 text-xs text-blue-200 max-w-3xl">
          *Crédito sujeito a análise e disponibilidade. Exclusivo para correntistas Banco do Brasil com acesso à linha de crédito &ldquo;Financiamento de bens e serviços&rdquo;.
        </p>
      </div>
    </section>
  );
}
