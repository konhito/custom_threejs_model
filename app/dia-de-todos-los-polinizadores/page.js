import Link from "next/link";

export const metadata = {
  title: "Día de Todos los Polinizadores",
  description:
    "Manifiesto del Día de Todos los Polinizadores dentro del universo AquaMundi.",
  alternates: {
    canonical: "https://www.aquamundi.org/dia-de-todos-los-polinizadores",
  },
};

const MANIFESTO_PDF = "https://www.asociacionnahiara.org/events/day-of-all-pollinators-manifesto.pdf";

export default function DiaPolinizadoresManifestoPage() {
  return (
    <main lang="es" className="relative min-h-screen overflow-hidden bg-[#071a25] text-[#f9f3e6]">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-12 h-72 w-72 rounded-full bg-[#2d6c8c]/45 blur-3xl" />
        <div className="absolute right-0 top-1/3 h-96 w-96 rounded-full bg-[#d98a3b]/30 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 h-72 w-72 rounded-full bg-[#5f8f57]/35 blur-3xl" />
      </div>

      <section className="relative mx-auto max-w-6xl px-6 py-14 md:py-20">
        <header className="rounded-3xl border border-[#f9f3e6]/20 bg-[#0b2533]/75 p-6 backdrop-blur md:p-10">
          <p
            className="text-xs uppercase tracking-[0.28em] text-[#f1c271]"
            style={{ fontFamily: "Lexend, sans-serif" }}
          >
            Universo Nahiara
          </p>

          <h1
            className="mt-4 text-balance text-3xl leading-tight sm:text-4xl md:text-6xl"
            style={{ fontFamily: "Playfair Display, serif" }}
          >
            Día de Todos los Polinizadores
          </h1>

          <p className="mt-4 max-w-3xl text-lg text-[#f9f3e6]/85" style={{ fontFamily: "Karla, sans-serif" }}>
            Manifesto fundacional para el 21 de junio, publicado en su URL permanente.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/reloj-dia-de-todos-los-polinizadores"
              className="rounded-full border border-[#f1c271] bg-[#f1c271] px-5 py-2.5 text-sm font-semibold text-[#1b1b1b] transition hover:-translate-y-0.5"
            >
              Ver reloj vivo
            </Link>
            <Link
              href="/pollinators"
              className="rounded-full border border-[#f9f3e6]/35 bg-[#f9f3e6]/8 px-5 py-2.5 text-sm font-semibold text-[#f9f3e6] transition hover:-translate-y-0.5"
            >
              Explorar polinizadores
            </Link>
          </div>
        </header>

        <article className="mt-8 rounded-3xl border border-[#f9f3e6]/20 bg-[#0e2a3a]/80 p-6 md:p-10">
          <h2 className="text-xl font-semibold">Manifiesto oficial</h2>
          <p className="mt-3 max-w-prose leading-relaxed text-[#f9f3e6]/85">
            Lee el documento fundacional del Día de Todos los Polinizadores publicado por la Asociación Nahiara.
          </p>
          <a href={MANIFESTO_PDF} className="mt-5 inline-flex min-h-11 items-center font-semibold text-[#f1c271] underline underline-offset-4">
            Leer el manifiesto en PDF
          </a>
        </article>
      </section>
    </main>
  );
}
