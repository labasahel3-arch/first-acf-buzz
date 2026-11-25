"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib2/supabase";

type Buzz = {
  id: number;
  created_at: string;
  team_id: number;
  round_id: number;
};

type Team = {
  id: number;
  name: string;
  public_code: string;
  score: number;
};

type Round = {
  id: number;
  number: number;
  current_question: string | null;
};

export default function BuzzPage() {
  const [round, setRound] = useState<Round | null>(null);
  const [buzzes, setBuzzes] = useState<Buzz[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);
  const [addingPoint, setAddingPoint] = useState<number | null>(null);
  const [pointsAttribues, setPointsAttribues] = useState<number[]>([]);
  const [message, setMessage] = useState("");

  async function chargerBuzzs() {
    const { data: roundData, error: roundError } = await supabase
      .from("rounds")
      .select("id, number, current_question")
      .eq("status", "open")
      .order("number", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (roundError) {
      console.error("Erreur recherche manche :", roundError);
      setMessage("Impossible de trouver la manche ouverte.");
      setLoading(false);
      return;
    }

    if (!roundData) {
      setRound(null);
      setBuzzes([]);
      setTeams([]);
      setMessage("Aucune manche n'est actuellement ouverte.");
      setLoading(false);
      return;
    }

    setRound(roundData);

    const { data: buzzData, error: buzzError } = await supabase
      .from("buzzes")
      .select("id, created_at, team_id, round_id")
      .eq("round_id", roundData.id)
      .order("created_at", { ascending: true });

    if (buzzError) {
      console.error("Erreur chargement buzzs :", buzzError);
      setMessage("Impossible de charger les buzzs.");
      setLoading(false);
      return;
    }

    const listeBuzzes = buzzData ?? [];
    setBuzzes(listeBuzzes);

    if (listeBuzzes.length === 0) {
      setTeams([]);
      setMessage("");
      setLoading(false);
      return;
    }

    const teamIds = listeBuzzes.map((buzz) => buzz.team_id);

    const { data: teamData, error: teamError } = await supabase
      .from("teams")
      .select("id, name, public_code, score")
      .in("id", teamIds);

    if (teamError) {
      console.error("Erreur chargement équipes :", teamError);
      setMessage("Impossible de charger les équipes.");
      setLoading(false);
      return;
    }

    setTeams(teamData ?? []);
    setMessage("");
    setLoading(false);
  }

  useEffect(() => {
    chargerBuzzs();

    const interval = setInterval(() => {
      chargerBuzzs();
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  function trouverEquipe(teamId: number) {
    return teams.find((team) => team.id === teamId);
  }

  function formaterHeure(date: string) {
    return new Date(date).toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      fractionalSecondDigits: 3,
    });
  }

  async function ajouterPoint(teamId: number, buzzId: number) {
    if (pointsAttribues.includes(buzzId)) {
      return;
    }

    const equipe = trouverEquipe(teamId);

    if (!equipe) {
      return;
    }

    setAddingPoint(buzzId);
    setMessage("");

    const nouveauScore = equipe.score + 1;

    const { error } = await supabase
      .from("teams")
      .update({
        score: nouveauScore,
      })
      .eq("id", teamId);

    if (error) {
      console.error("Erreur ajout point :", error);
      setMessage("Impossible d'ajouter le point.");
      setAddingPoint(null);
      return;
    }

    setTeams((equipes) =>
      equipes.map((team) =>
        team.id === teamId
          ? {
              ...team,
              score: nouveauScore,
            }
          : team
      )
    );

    setPointsAttribues((points) => [...points, buzzId]);
    setMessage(`+1 point pour ${equipe.name}.`);
    setAddingPoint(null);
  }

  async function reinitialiserBuzzs() {
    if (!round) {
      return;
    }

    const confirmation = window.confirm(
      `Réinitialiser tous les buzzs de la manche ${round.number} ?`
    );

    if (!confirmation) {
      return;
    }

    setResetting(true);
    setMessage("");

    const { error } = await supabase
      .from("buzzes")
      .delete()
      .eq("round_id", round.id);

    if (error) {
      console.error("Erreur réinitialisation buzzs :", error);
      setMessage("Impossible de réinitialiser les buzzs.");
      setResetting(false);
      return;
    }

    setBuzzes([]);
    setTeams([]);
    setPointsAttribues([]);
    setMessage("Les buzzs ont été réinitialisés.");
    setResetting(false);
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
              Buzz en direct
            </p>
          </div>

          <div className="rounded-full bg-[#14213d] px-4 py-2 text-xs font-bold text-white">
            ACF BUZZ
          </div>
        </header>

        <section className="mt-14">

          <div className="mb-4 inline-flex rounded-full bg-[#e63946] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white">
            En direct
          </div>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

            <div>
              <h2 className="text-4xl font-black sm:text-5xl">
                Buzz en direct
              </h2>

              <p className="mt-4 max-w-2xl text-[#667085]">
                L'ordre des équipes est mis à jour automatiquement.
              </p>
            </div>

            {round && (
              <div className="rounded-2xl bg-white px-5 py-4 text-center shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
                  Manche
                </p>

                <p className="mt-1 text-2xl font-black">
                  {round.number}
                </p>
              </div>
            )}

          </div>

        </section>

        {round && (
          <section className="mt-8">
            <div className="rounded-2xl bg-[#14213d] p-6 text-white shadow-sm">

              <p className="text-xs font-bold uppercase tracking-[0.15em] text-white/60">
                Question actuelle
              </p>

              {round.current_question ? (
                <p className="mt-4 text-2xl font-black leading-tight sm:text-3xl">
                  {round.current_question}
                </p>
              ) : (
                <p className="mt-4 text-base font-semibold text-white/60">
                  Aucune question enregistrée pour le moment.
                </p>
              )}

            </div>
          </section>
        )}

        <section className="mt-8">

          {round && (
            <div className="flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">

              <div>
                <h3 className="font-bold">
                  Nouvelle question
                </h3>

                <p className="mt-1 text-sm text-[#667085]">
                  Efface les buzzs actuels pour permettre aux équipes de
                  buzzer à nouveau.
                </p>
              </div>

              <button
                type="button"
                onClick={reinitialiserBuzzs}
                disabled={resetting || buzzes.length === 0}
                className="rounded-xl bg-[#e63946] px-5 py-3 text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {resetting
                  ? "Réinitialisation..."
                  : "Réinitialiser les buzzs"}
              </button>

            </div>
          )}

        </section>

        <section className="mt-6">

          {loading ? (
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
              <p className="text-sm text-[#667085]">
                Chargement des buzzs...
              </p>
            </div>
          ) : !round ? (
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm">

              <div className="text-5xl">
                🎤
              </div>

              <h3 className="mt-5 text-xl font-bold">
                Aucune manche ouverte
              </h3>

              <p className="mt-2 text-sm text-[#667085]">
                Ouvre une manche pour commencer à recevoir les buzzs.
              </p>

            </div>
          ) : buzzes.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center shadow-sm">

              <div className="text-5xl">
                ⚡
              </div>

              <h3 className="mt-5 text-xl font-bold">
                En attente du premier buzz...
              </h3>

              <p className="mt-2 text-sm text-[#667085]">
                Les buzzs apparaîtront automatiquement ici.
              </p>

            </div>
          ) : (
            <div className="space-y-4">

              {buzzes.map((buzz, index) => {
                const team = trouverEquipe(buzz.team_id);
                const pointAttribue = pointsAttribues.includes(buzz.id);

                return (
                  <div
                    key={buzz.id}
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
                            {team?.name ?? "Équipe inconnue"}
                          </h3>

                          {index === 0 && (
                            <span className="rounded-full bg-[#e63946] px-3 py-1 text-xs font-bold text-white">
                              PREMIER
                            </span>
                          )}

                        </div>

                        <p className="mt-1 text-sm text-[#667085]">
                          Code : {team?.public_code ?? "—"}
                        </p>

                        <p className="mt-1 text-sm font-bold text-[#14213d]">
                          Score : {team?.score ?? 0} point
                          {(team?.score ?? 0) !== 1 ? "s" : ""}
                        </p>

                      </div>

                      <div className="text-left sm:text-right">

                        <p className="text-lg font-black tabular-nums">
                          {formaterHeure(buzz.created_at)}
                        </p>

                        <p className="mt-1 text-xs text-[#667085]">
                          Heure du buzz
                        </p>

                      </div>

                    </div>

                    <div className="mt-5 border-t border-black/5 pt-4">

                      <button
                        type="button"
                        onClick={() => ajouterPoint(buzz.team_id, buzz.id)}
                        disabled={pointAttribue || addingPoint === buzz.id}
                        className={`w-full rounded-xl px-4 py-3 text-sm font-bold transition ${
                          pointAttribue
                            ? "cursor-not-allowed bg-green-100 text-green-700"
                            : "bg-[#14213d] text-white hover:opacity-90"
                        } disabled:cursor-not-allowed`}
                      >
                        {pointAttribue
                          ? "✓ +1 point attribué"
                          : addingPoint === buzz.id
                            ? "Ajout du point..."
                            : "✓ Bonne réponse : +1 point"}
                      </button>

                    </div>

                  </div>
                );
              })}

            </div>
          )}

          {message && (
            <div className="mt-6 rounded-xl bg-white p-4 text-sm font-semibold shadow-sm">
              {message}
            </div>
          )}

        </section>

        <div className="mt-10 flex flex-wrap gap-5">

          <a
            href="/organisateur"
            className="text-sm font-bold text-[#14213d] hover:underline"
          >
            ← Retour à l'espace organisateur
          </a>

          <a
            href="/organisateur/manches"
            className="text-sm font-bold text-[#14213d] hover:underline"
          >
            Gérer les manches →
          </a>

        </div>

        <footer className="mt-16 border-t border-black/5 py-6 text-center text-xs text-[#667085]">
          FIRST — Buzz en direct
        </footer>

      </div>
    </main>
  );
}