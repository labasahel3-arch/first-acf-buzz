"use client";

import { useRouter } from "next/navigation";
import { supabase } from "@/lib2/supabase";

export default function Organisateur() {
  const router = useRouter();

  async function nouvellePartie() {
    const confirmation = window.confirm(
      "Créer une nouvelle partie ?\n\nCette action supprimera les équipes, les manches et les buzzs de la partie actuelle."
    );

    if (!confirmation) {
      return;
    }

    const { error: buzzError } = await supabase
      .from("buzzes")
      .delete()
      .neq("id", 0);

    if (buzzError) {
      console.error("Erreur suppression buzzs :", buzzError);
      alert("Impossible de supprimer les buzzs.");
      return;
    }

    const { error: roundError } = await supabase
      .from("rounds")
      .delete()
      .neq("id", 0);

    if (roundError) {
      console.error("Erreur suppression manches :", roundError);
      alert("Impossible de supprimer les manches.");
      return;
    }

    const { error: teamError } = await supabase
      .from("teams")
      .delete()
      .neq("id", 0);

    if (teamError) {
      console.error("Erreur suppression équipes :", teamError);
      alert("Impossible de supprimer les équipes.");
      return;
    }

    router.push("/organisateur/equipes");
  }

  return (
    <main className="min-h-screen bg-[#f7f5ef] text-[#14213d]">
      <div className="mx-auto min-h-screen max-w-6xl px-6 py-8">

        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-[0.25em]">
              FIRST
            </h1>

            <p className="mt-1 text-sm text-[#667085]">
              Espace organisateur
            </p>
          </div>

          <div className="rounded-full bg-[#14213d] px-4 py-2 text-xs font-bold text-white">
            ACF BUZZ
          </div>
        </header>

        <section className="mt-16">

          <div className="mb-10">
            <div className="mb-4 inline-flex rounded-full bg-[#e63946] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white">
              Organisation
            </div>

            <h2 className="text-4xl font-black sm:text-5xl">
              Espace organisateur
            </h2>

            <p className="mt-4 max-w-2xl text-[#667085]">
              Préparez votre partie, gérez les équipes et contrôlez le
              déroulement du jeu depuis une seule interface.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

            <div className="rounded-2xl bg-white p-6 shadow-sm">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f7f5ef] text-2xl">
                🎮
              </div>

              <h3 className="mt-5 text-xl font-bold">
                Nouvelle partie
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#667085]">
                Commencez une nouvelle partie avec des équipes et des manches
                vierges.
              </p>

              <button
                type="button"
                onClick={nouvellePartie}
                className="mt-6 w-full rounded-xl bg-[#14213d] px-4 py-3 text-sm font-bold text-white transition hover:opacity-90"
              >
                Créer une partie
              </button>

            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f7f5ef] text-2xl">
                👥
              </div>

              <h3 className="mt-5 text-xl font-bold">
                Équipes
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#667085]">
                Créez et gérez les équipes qui participent à la partie.
              </p>

              <button
                type="button"
                onClick={() => router.push("/organisateur/equipes")}
                className="mt-6 w-full rounded-xl border border-[#14213d] px-4 py-3 text-sm font-bold text-[#14213d] transition hover:bg-[#14213d] hover:text-white"
              >
                Gérer les équipes
              </button>

            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f7f5ef] text-2xl">
                🎤
              </div>

              <h3 className="mt-5 text-xl font-bold">
                Manches
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#667085]">
                Ouvrez une manche et contrôlez les buzz des équipes.
              </p>

              <button
                type="button"
                onClick={() => router.push("/organisateur/manches")}
                className="mt-6 w-full rounded-xl border border-[#14213d] px-4 py-3 text-sm font-bold text-[#14213d] transition hover:bg-[#14213d] hover:text-white"
              >
                Gérer les manches
              </button>

            </div>

            <div className="rounded-2xl bg-[#14213d] p-6 text-white shadow-sm">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-2xl">
                ⚡
              </div>

              <h3 className="mt-5 text-xl font-bold">
                Buzz en direct
              </h3>

              <p className="mt-2 text-sm leading-6 text-white/70">
                Visualisez immédiatement l'ordre dans lequel les équipes
                répondent.
              </p>

              <button
                type="button"
                onClick={() => router.push("/organisateur/buzz")}
                className="mt-6 w-full rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#14213d] transition hover:bg-white/90"
              >
                Ouvrir le buzzer
              </button>

            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f7f5ef] text-2xl">
                🏆
              </div>

              <h3 className="mt-5 text-xl font-bold">
                Scores
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#667085]">
                Consultez et modifiez les points des différentes équipes.
              </p>

              <button
                type="button"
                onClick={() => router.push("/organisateur/scores")}
                className="mt-6 w-full rounded-xl border border-[#14213d] px-4 py-3 text-sm font-bold text-[#14213d] transition hover:bg-[#14213d] hover:text-white"
              >
                Voir les scores
              </button>

            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f7f5ef] text-2xl">
                📱
              </div>

              <h3 className="mt-5 text-xl font-bold">
                QR codes
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#667085]">
                Générez les QR codes permettant aux participants de rejoindre
                leur équipe.
              </p>

              <button
                type="button"
                onClick={() => router.push("/organisateur/qr-codes")}
                className="mt-6 w-full rounded-xl border border-[#14213d] px-4 py-3 text-sm font-bold text-[#14213d] transition hover:bg-[#14213d] hover:text-white"
              >
                Gérer les QR codes
              </button>

            </div>

          </div>
        </section>

        <footer className="mt-16 border-t border-black/5 py-6 text-center text-xs text-[#667085]">
          FIRST — Espace organisateur
        </footer>

      </div>
    </main>
  );
}