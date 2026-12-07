
"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib2/supabase";

type Team = {
  id: number;
  name: string;
  public_code: string;
};

type Round = {
  id: number;
  number: number;
  current_question: string | null;
};

function ParticipantContent() {
  const searchParams = useSearchParams();
  const teamCode = searchParams.get("team");

  const [team, setTeam] = useState<Team | null>(null);
  const [round, setRound] = useState<Round | null>(null);
  const [loading, setLoading] = useState(true);
  const [buzzing, setBuzzing] = useState(false);
  const [buzzed, setBuzzed] = useState(false);
  const [message, setMessage] = useState("");

  // Charger l'équipe
  useEffect(() => {
    async function chargerEquipe() {
      if (!teamCode) {
        setMessage("Aucune équipe n'a été indiquée.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("teams")
        .select("id, name, public_code")
        .eq("public_code", teamCode)
        .single();

      if (error) {
        console.error("Erreur chargement équipe :", error);
        setMessage("Équipe introuvable.");
        setLoading(false);
        return;
      }

      setTeam(data);
      setLoading(false);
    }

    chargerEquipe();
  }, [teamCode]);

  // Actualiser la manche et vérifier les buzzs
  useEffect(() => {
    if (!team) return;

    const teamId = team.id;

    async function actualiserManche() {
      const { data: roundData, error } = await supabase
        .from("rounds")
        .select("id, number, current_question")
        .eq("status", "open")
        .order("number", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error("Erreur chargement manche :", error);
        return;
      }

      if (!roundData) {
        setRound(null);
        setBuzzed(false);
        return;
      }

      setRound(roundData);

      const { data: buzzData, error: buzzError } = await supabase
        .from("buzzes")
        .select("id")
        .eq("round_id", roundData.id)
        .eq("team_id", teamId)
        .maybeSingle();

      if (buzzError) {
        console.error("Erreur vérification buzz :", buzzError);
        return;
      }

      setBuzzed(!!buzzData);
    }

    actualiserManche();

    const interval = setInterval(() => {
      actualiserManche();
    }, 1000);

    return () => clearInterval(interval);
  }, [team]);

  // Enregistrer le buzz
  async function buzzer() {
    if (!team || !round || buzzing || buzzed) {
      return;
    }

    const teamId = team.id;

    setBuzzing(true);
    setMessage("");

    const { data: currentRound, error: roundError } = await supabase
      .from("rounds")
      .select("id, number")
      .eq("status", "open")
      .order("number", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (roundError) {
      console.error("Erreur recherche manche :", roundError);
      setMessage("Impossible de vérifier la manche.");
      setBuzzing(false);
      return;
    }

    if (!currentRound) {
      setMessage("Aucune manche n'est actuellement ouverte.");
      setBuzzing(false);
      return;
    }

    const { error: buzzError } = await supabase
      .from("buzzes")
      .insert({
        round_id: currentRound.id,
        team_id: teamId,
      });

    if (buzzError) {
      if (buzzError.code === "23505") {
        setBuzzed(true);
        setMessage("Votre équipe a déjà buzzé !");
      } else {
        console.error("Erreur enregistrement buzz :", buzzError);
        setMessage("Impossible d'enregistrer le buzz.");
      }

      setBuzzing(false);
      return;
    }

    setBuzzed(true);
    setMessage(`Buzz enregistré pour la manche ${currentRound.number} !`);
    setBuzzing(false);
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f5ef] text-[#14213d]">
        <p className="text-sm font-semibold">
          Chargement...
        </p>
      </main>
    );
  }

  if (!team) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f5ef] px-6 text-[#14213d]">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
          <div className="text-5xl">
            ❌
          </div>

          <h1 className="mt-5 text-2xl font-black">
            Équipe introuvable
          </h1>

          <p className="mt-3 text-sm text-[#667085]">
            {message}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f5ef] text-[#14213d]">
      <div className="mx-auto flex min-h-screen max-w-md flex-col px-6 py-8">

        <header className="text-center">
          <h1 className="text-4xl font-black tracking-[0.25em]">
            FIRST
          </h1>

          <p className="mt-2 text-sm text-[#667085]">
            Blind test • Quiz • Équipes
          </p>
        </header>

        <section className="flex flex-1 flex-col items-center justify-center">

          <div className="mb-6 text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#667085]">
              Votre équipe
            </p>

            <h2 className="mt-2 text-4xl font-black">
              {team.name}
            </h2>

            <div className="mt-4 inline-flex rounded-full bg-white px-5 py-2 text-sm font-black tracking-[0.2em] shadow-sm">
              {team.public_code}
            </div>
          </div>

          <div className="mb-8 w-full rounded-2xl bg-[#14213d] p-5 text-center text-white shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-white/60">
              Question actuelle
            </p>

            {round?.current_question ? (
              <p className="mt-3 text-xl font-black">
                {round.current_question}
              </p>
            ) : (
              <p className="mt-3 text-sm text-white/60">
                En attente de la prochaine question...
              </p>
            )}

            {round && (
              <p className="mt-3 text-xs font-semibold text-white/50">
                Manche {round.number}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={buzzer}
            disabled={!round || buzzing || buzzed}
            className={`flex h-64 w-64 items-center justify-center rounded-full text-5xl font-black text-white shadow-2xl transition ${
              buzzed
                ? "cursor-not-allowed bg-green-600"
                : !round
                  ? "cursor-not-allowed bg-gray-400"
                  : "bg-[#e63946] hover:scale-105 active:scale-95"
            } disabled:cursor-not-allowed`}
          >
            {buzzing ? "..." : buzzed ? "✓" : "BUZZ"}
          </button>

          <p className="mt-8 min-h-10 text-center text-sm font-semibold text-[#667085]">
            {message ||
              (!round
                ? "En attente de l'ouverture d'une manche."
                : buzzed
                  ? "Votre équipe a buzzé !"
                  : "Appuyez sur le bouton lorsque vous voulez répondre.")}
          </p>

        </section>

        <footer className="border-t border-black/5 pt-5 text-center text-xs text-[#667085]">
          FIRST — ACF BUZZ
        </footer>

      </div>
    </main>
  );
}

export default function Participant() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#f7f5ef] text-[#14213d]">
          <p className="text-sm font-semibold">
            Chargement de FIRST...
          </p>
        </main>
      }
    >
      <ParticipantContent />
    </Suspense>
  );
}
