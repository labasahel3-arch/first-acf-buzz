"use client";

import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-[#f7f5ef] text-[#14213d]">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-8">

        {/* Header */}
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-[0.25em]">
              FIRST
            </h1>
            <p className="mt-1 text-sm text-[#667085]">
              Blind test • Quiz • Équipes
            </p>
          </div>

          <div className="rounded-full bg-white px-4 py-2 text-xs font-semibold shadow-sm">
            ACF BUZZ
          </div>
        </header>

        {/* Hero */}
        <section className="flex flex-1 items-center justify-center py-16">
          <div className="w-full max-w-4xl text-center">

            <div className="mb-6 inline-flex rounded-full bg-[#14213d] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white">
              Le jeu commence ici
            </div>

            <h2 className="text-5xl font-black tracking-tight sm:text-7xl">
              Qui sera le
              <span className="block text-[#e63946]">
                FIRST ?
              </span>
            </h2>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-[#667085] sm:text-lg">
              Une plateforme simple et rapide pour organiser vos blind tests,
              quiz et jeux en équipe.
            </p>

            {/* Actions */}
            <div className="mx-auto mt-10 grid max-w-2xl gap-4 sm:grid-cols-2">

              {/* Organisateur */}
              <button
                type="button"
                onClick={() => router.push("/organisateur")}
                className="group rounded-2xl bg-[#14213d] p-6 text-left text-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-2xl">
                  🎤
                </div>

                <h3 className="text-xl font-bold">
                  Espace organisateur
                </h3>

                <p className="mt-2 text-sm leading-6 text-white/70">
                  Créer une partie, gérer les équipes, les manches et les
                  scores.
                </p>

                <div className="mt-5 text-sm font-bold text-white">
                  Accéder →
                </div>
              </button>

              {/* Participant */}
              <button
                type="button"
                className="group rounded-2xl border border-black/5 bg-white p-6 text-left shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#f7f5ef] text-2xl">
                  📱
                </div>

                <h3 className="text-xl font-bold">
                  Rejoindre une équipe
                </h3>

                <p className="mt-2 text-sm leading-6 text-[#667085]">
                  Scannez le QR code de votre équipe et préparez-vous à buzzer.
                </p>

                <div className="mt-5 text-sm font-bold text-[#14213d]">
                  Rejoindre →
                </div>
              </button>

            </div>

            {/* Features */}
            <div className="mt-12 grid grid-cols-1 gap-4 text-left sm:grid-cols-3">

              <div className="rounded-2xl bg-white p-5 shadow-sm">
                <div className="text-2xl">⚡</div>
                <h4 className="mt-3 font-bold">
                  Rapide
                </h4>
                <p className="mt-1 text-sm leading-5 text-[#667085]">
                  Le premier buzz est enregistré instantanément.
                </p>
              </div>

              <div className="rounded-2xl bg-white p-5 shadow-sm">
                <div className="text-2xl">📲</div>
                <h4 className="mt-3 font-bold">
                  Sans installation
                </h4>
                <p className="mt-1 text-sm leading-5 text-[#667085]">
                  Les participants jouent directement depuis leur téléphone.
                </p>
              </div>

              <div className="rounded-2xl bg-white p-5 shadow-sm">
                <div className="text-2xl">🏆</div>
                <h4 className="mt-3 font-bold">
                  En direct
                </h4>
                <p className="mt-1 text-sm leading-5 text-[#667085]">
                  L'organisateur suit les buzz et les scores en temps réel.
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-black/5 pt-5 text-center text-xs text-[#667085]">
          FIRST — Une application ACF BUZZ
        </footer>

      </div>
    </main>
  );
}