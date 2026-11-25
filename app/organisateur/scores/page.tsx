"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib2/supabase";

type Team = {
  id: number;
  name: string;
  public_code: string;
  score: number;
};

export default function Scores() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  async function chargerEquipes() {
    setLoading(true);

    const { data, error } = await supabase
      .from("teams")
      .select("id, name, public_code, score")
      .order("score", { ascending: false })
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Erreur chargement scores :", error);
      setMessage("Impossible de charger les scores.");
      setLoading(false);
      return;
    }

    setTeams(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    chargerEquipes();
  }, []);

  async function modifierScore(teamId: number, nouveauScore: number) {
    setSavingId(teamId);
    setMessage("");

    const score = Math.max(0, Math.floor(nouveauScore));

    const { error } = await supabase
      .from("teams")
      .update({
        score,
      })
      .eq("id", teamId);

    if (error) {
      console.error("Erreur modification score :", error);
      setMessage("Impossible de modifier le score.");
      setSavingId(null);
      return;
    }

    setTeams((equipes) =>
      equipes
        .map((team) =>
          team.id === teamId
            ? { ...team, score }
            : team
        )
        .sort((a, b) => b.score - a.score)
    );

    setSavingId(null);
  }

  return (
    <main className="min-h-screen bg-[#f7f5ef] text-[#14213d]">
      <div className="mx-auto min-h-screen max-w-5xl px-6 py-8">

        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-[0.25em]">
              FIRST
            </h1>

            <p className="mt-1 text-sm text-[#667085]">
              Gestion des scores
            </p>
          </div>

          <div className="rounded-full bg-[#14213d] px-4 py-2 text-xs font-bold text-white">
            ACF BUZZ
          </div>
        </header>

        <section className="mt-14">

          <div className="mb-4 inline-flex rounded-full bg-[#e63946] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white">
            Classement
          </div>

          <h2 className="text-4xl font-black sm:text-5xl">
            Scores
          </h2>

          <p className="mt-4 max-w-2xl text-[#667085]">
            Consultez le classement et modifiez les points des équipes
            pendant la partie.
          </p>

        </section>

        <section className="mt-10">

          {loading ? (
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
              <p className="text-sm text-[#667085]">
                Chargement des scores...
              </p>
            </div>
          ) : teams.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm">

              <div className="text-5xl">
                🏆
              </div>

              <h3 className="mt-5 text-xl font-bold">
                Aucune équipe
              </h3>

              <p className="mt-2 text-sm text-[#667085]">
                Crée d'abord des équipes pour afficher le classement.
              </p>

            </div>
          ) : (
            <div className="space-y-4">

              {teams.map((team, index) => (

                <div
                  key={team.id}
                  className={`rounded-2xl bg-white p-5 shadow-sm ${
                    index === 0
                      ? "border-2 border-[#e63946]"
                      : ""
                  }`}
                >

                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

                    <div
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-xl font-black ${
                        index === 0
                          ? "bg-[#e63946] text-white"
                          : "bg-[#f7f5ef] text-[#14213d]"
                      }`}
                    >
                      {index + 1}
                    </div>

                    <div className="min-w-0 flex-1">

                      <div className="flex flex-wrap items-center gap-2">

                        <h3 className="text-xl font-black">
                          {team.name}
                        </h3>

                        {index === 0 && (
                          <span className="rounded-full bg-[#e63946] px-3 py-1 text-xs font-bold text-white">
                            PREMIER
                          </span>
                        )}

                      </div>

                      <p className="mt-1 text-sm text-[#667085]">
                        Code : {team.public_code}
                      </p>

                    </div>

                    <div className="flex items-center gap-3">

                      <input
                        type="number"
                        min="0"
                        value={team.score}
                        onChange={(event) => {
                          const value = Number(event.target.value);

                          setTeams((equipes) =>
                            equipes.map((currentTeam) =>
                              currentTeam.id === team.id
                                ? {
                                    ...currentTeam,
                                    score: Number.isNaN(value)
                                      ? 0
                                      : value,
                                  }
                                : currentTeam
                            )
                          );
                        }}
                        onBlur={(event) => {
                          modifierScore(
                            team.id,
                            Number(event.target.value)
                          );
                        }}
                        className="w-24 rounded-xl border border-black/10 px-3 py-3 text-center text-xl font-black outline-none focus:border-[#14213d]"
                      />

                      <span className="text-sm font-bold text-[#667085]">
                        pts
                      </span>

                    </div>

                  </div>

                  {savingId === team.id && (
                    <p className="mt-3 text-right text-xs font-semibold text-[#667085]">
                      Enregistrement...
                    </p>
                  )}

                </div>

              ))}

            </div>
          )}

          {message && (
            <div className="mt-6 rounded-xl bg-white p-4 text-sm font-semibold text-[#e63946] shadow-sm">
              {message}
            </div>
          )}

        </section>

        <div className="mt-10">

          <a
            href="/organisateur"
            className="text-sm font-bold text-[#14213d] hover:underline"
          >
            ← Retour à l'espace organisateur
          </a>

        </div>

        <footer className="mt-16 border-t border-black/5 py-6 text-center text-xs text-[#667085]">
          FIRST — Scores
        </footer>

      </div>
    </main>
  );
}