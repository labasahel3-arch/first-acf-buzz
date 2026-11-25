"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib2/supabase";

type Round = {
  id: number;
  number: number;
  status: "open" | "closed";
  created_at: string;
  current_question: string | null;
};

export default function Manches() {
  const [rounds, setRounds] = useState<Round[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [question, setQuestion] = useState("");

  async function chargerManches() {
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase
      .from("rounds")
      .select("*")
      .order("number", { ascending: true });

    if (error) {
      console.error("Erreur chargement manches :", error);
      setMessage("Impossible de charger les manches.");
      setLoading(false);
      return;
    }

    setRounds(data ?? []);

    const mancheOuverte = (data ?? []).find(
      (round) => round.status === "open"
    );

    setQuestion(mancheOuverte?.current_question ?? "");

    setLoading(false);
  }

  useEffect(() => {
    chargerManches();
  }, []);

  async function ouvrirManche() {
    setActionLoading(true);
    setMessage("");

    const mancheOuverte = rounds.find(
      (round) => round.status === "open"
    );

    if (mancheOuverte) {
      setMessage(`La manche ${mancheOuverte.number} est déjà ouverte.`);
      setActionLoading(false);
      return;
    }

    const prochainNumero =
      rounds.length > 0
        ? Math.max(...rounds.map((round) => round.number)) + 1
        : 1;

    const { error } = await supabase.from("rounds").insert({
      number: prochainNumero,
      status: "open",
      current_question: "",
    });

    if (error) {
      console.error("Erreur ouverture manche :", error);
      setMessage("Impossible d'ouvrir la manche.");
      setActionLoading(false);
      return;
    }

    setMessage(`La manche ${prochainNumero} est maintenant ouverte.`);

    await chargerManches();

    setActionLoading(false);
  }

  async function rouvrirManche(
    roundId: number,
    roundNumber: number
  ) {
    setActionLoading(true);
    setMessage("");

    const mancheOuverte = rounds.find(
      (round) => round.status === "open"
    );

    if (mancheOuverte) {
      setMessage(
        `Impossible de réouvrir la manche ${roundNumber} : la manche ${mancheOuverte.number} est déjà ouverte.`
      );
      setActionLoading(false);
      return;
    }

    const { error } = await supabase
      .from("rounds")
      .update({
        status: "open",
      })
      .eq("id", roundId);

    if (error) {
      console.error("Erreur réouverture manche :", error);
      setMessage("Impossible de réouvrir la manche.");
      setActionLoading(false);
      return;
    }

    setMessage(`La manche ${roundNumber} est de nouveau ouverte.`);

    await chargerManches();

    setActionLoading(false);
  }

  async function fermerManche(
    roundId: number,
    roundNumber: number
  ) {
    setActionLoading(true);
    setMessage("");

    const { error } = await supabase
      .from("rounds")
      .update({
        status: "closed",
      })
      .eq("id", roundId);

    if (error) {
      console.error("Erreur fermeture manche :", error);
      setMessage("Impossible de fermer la manche.");
      setActionLoading(false);
      return;
    }

    setMessage(`La manche ${roundNumber} est fermée.`);

    await chargerManches();

    setActionLoading(false);
  }

  async function enregistrerQuestion(roundId: number) {
    setActionLoading(true);
    setMessage("");

    const { error } = await supabase
      .from("rounds")
      .update({
        current_question: question,
      })
      .eq("id", roundId);

    if (error) {
      console.error("Erreur enregistrement question :", error);
      setMessage("Impossible d'enregistrer la question.");
      setActionLoading(false);
      return;
    }

    setMessage("Question enregistrée.");

    await chargerManches();

    setActionLoading(false);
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
              Gestion des manches
            </p>
          </div>

          <div className="rounded-full bg-[#14213d] px-4 py-2 text-xs font-bold text-white">
            ACF BUZZ
          </div>
        </header>

        <section className="mt-14">

          <div className="mb-4 inline-flex rounded-full bg-[#e63946] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white">
            Jeu
          </div>

          <h2 className="text-4xl font-black sm:text-5xl">
            Gérer les manches
          </h2>

          <p className="mt-4 max-w-2xl text-[#667085]">
            Ouvrez une manche lorsque les équipes sont prêtes à jouer.
            Les buzz pourront ensuite être enregistrés pendant cette manche.
          </p>

        </section>

        <section className="mt-10 rounded-2xl bg-white p-6 shadow-sm">

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <h3 className="text-xl font-bold">
                Nouvelle manche
              </h3>

              <p className="mt-2 text-sm text-[#667085]">
                Une seule manche peut être ouverte à la fois.
              </p>
            </div>

            <button
              type="button"
              onClick={ouvrirManche}
              disabled={actionLoading}
              className="rounded-xl bg-[#14213d] px-6 py-3 text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {actionLoading
                ? "Chargement..."
                : "Ouvrir une nouvelle manche"}
            </button>

          </div>

          {message && (
            <div className="mt-5 rounded-xl bg-[#f7f5ef] p-4 text-sm font-semibold">
              {message}
            </div>
          )}

        </section>

        <section className="mt-8">

          <div className="mb-4 flex items-center justify-between">

            <h3 className="text-xl font-bold">
              Manches
            </h3>

            <span className="rounded-full bg-white px-4 py-2 text-xs font-bold shadow-sm">
              {rounds.length} manche{rounds.length > 1 ? "s" : ""}
            </span>

          </div>

          {loading ? (
            <div className="rounded-2xl bg-white p-6 text-sm text-[#667085] shadow-sm">
              Chargement des manches...
            </div>
          ) : rounds.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm">

              <div className="text-4xl">
                🎤
              </div>

              <p className="mt-4 font-bold">
                Aucune manche pour le moment
              </p>

              <p className="mt-2 text-sm text-[#667085]">
                Clique sur « Ouvrir une nouvelle manche » pour commencer.
              </p>

            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

              {rounds.map((round) => (

                <div
                  key={round.id}
                  className="rounded-2xl bg-white p-5 shadow-sm"
                >

                  <div className="flex items-start justify-between">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7f5ef] font-black">
                      {round.number}
                    </div>

                    {round.status === "open" ? (
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                        Ouverte
                      </span>
                    ) : (
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-600">
                        Fermée
                      </span>
                    )}

                  </div>

                  <h4 className="mt-5 text-xl font-bold">
                    Manche {round.number}
                  </h4>

                  <p className="mt-2 text-sm text-[#667085]">
                    {round.status === "open"
                      ? "Les équipes peuvent maintenant buzzer."
                      : "Cette manche est terminée."}
                  </p>

                  {round.status === "open" && (
                    <div className="mt-5">

                      <label className="text-sm font-bold">
                        Question actuelle
                      </label>

                      <textarea
                        value={question}
                        onChange={(e) =>
                          setQuestion(e.target.value)
                        }
                        placeholder="Écrivez la question..."
                        rows={4}
                        className="mt-2 w-full resize-none rounded-xl border border-black/10 px-4 py-3 text-sm outline-none transition focus:border-[#14213d]"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          enregistrerQuestion(round.id)
                        }
                        disabled={actionLoading}
                        className="mt-3 w-full rounded-xl bg-[#e63946] px-4 py-3 text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Enregistrer la question
                      </button>

                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      round.status === "open"
                        ? fermerManche(round.id, round.number)
                        : rouvrirManche(round.id, round.number)
                    }
                    disabled={actionLoading}
                    className={
                      round.status === "open"
                        ? "mt-5 w-full rounded-xl border border-[#e63946] px-4 py-3 text-sm font-bold text-[#e63946] transition hover:bg-[#e63946] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                        : "mt-5 w-full rounded-xl bg-[#14213d] px-4 py-3 text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    }
                  >
                    {round.status === "open"
                      ? "Fermer la manche"
                      : "Réouvrir la manche"}
                  </button>

                </div>

              ))}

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
          FIRST — Gestion des manches
        </footer>

      </div>
    </main>
  );
}