
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib2/supabase";

type Team = {
  id: number;
  name: string;
  public_code: string;
  created_at: string;
};

function generateCode(): string {
  const caracteres = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";

  for (let i = 0; i < 6; i++) {
    code += caracteres.charAt(
      Math.floor(Math.random() * caracteres.length)
    );
  }

  return code;
}

export default function Equipes() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState("");
  const [messageError, setMessageError] = useState(false);

  async function chargerEquipes() {
    setLoading(true);

    const { data, error } = await supabase
      .from("teams")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Erreur chargement équipes :", error);
      setMessage(`Erreur de chargement : ${error.message}`);
      setMessageError(true);
      setLoading(false);
      return;
    }

    setTeams(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    chargerEquipes();
  }, []);

  async function creerEquipe() {
    const nomEquipe = name.trim();

    if (!nomEquipe) {
      setMessage("Entre un nom d'équipe.");
      setMessageError(true);
      return;
    }

    setCreating(true);
    setMessage("");

    let equipeCreee = false;
    let derniereErreur = "";

    // On essaie plusieurs codes en cas de doublon
    for (let tentative = 0; tentative < 5; tentative++) {
      const publicCode = generateCode();

      const { error } = await supabase
        .from("teams")
        .insert({
          name: nomEquipe,
          public_code: publicCode,
        });

      if (!error) {
        equipeCreee = true;
        break;
      }

      console.error("Erreur création équipe :", error);

      derniereErreur = `${error.message} (Code : ${error.code})`;

      // Si le code existe déjà, on en génère un autre
      if (error.code !== "23505") {
        break;
      }
    }

    if (!equipeCreee) {
      setMessage(`Impossible de créer l'équipe : ${derniereErreur}`);
      setMessageError(true);
      setCreating(false);
      return;
    }

    setName("");
    setMessage("Équipe créée avec succès !");
    setMessageError(false);

    await chargerEquipes();

    setCreating(false);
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
              Gestion des équipes
            </p>
          </div>

          <div className="rounded-full bg-[#14213d] px-4 py-2 text-xs font-bold text-white">
            ACF BUZZ
          </div>
        </header>

        <section className="mt-14">
          <div className="mb-4 inline-flex rounded-full bg-[#e63946] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white">
            Équipes
          </div>

          <h2 className="text-4xl font-black sm:text-5xl">
            Gérer les équipes
          </h2>

          <p className="mt-4 max-w-2xl text-[#667085]">
            Créez les équipes qui participeront à votre partie.
            Chaque équipe recevra automatiquement un code unique.
          </p>
        </section>

        <section className="mt-10 rounded-2xl bg-white p-6 shadow-sm">
          <h3 className="text-xl font-bold">
            Ajouter une équipe
          </h3>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  creerEquipe();
                }
              }}
              placeholder="Nom de l'équipe"
              className="flex-1 rounded-xl border border-black/10 px-4 py-3 text-sm outline-none transition focus:border-[#14213d]"
            />

            <button
              type="button"
              onClick={creerEquipe}
              disabled={creating}
              className="rounded-xl bg-[#14213d] px-6 py-3 text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {creating ? "Création..." : "Ajouter l'équipe"}
            </button>
          </div>

          {message && (
            <div
              className={`mt-4 rounded-xl p-3 text-sm font-semibold ${
                messageError
                  ? "bg-red-50 text-red-700"
                  : "bg-green-50 text-green-700"
              }`}
            >
              {message}
            </div>
          )}
        </section>

        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-xl font-bold">
              Équipes créées
            </h3>

            <span className="rounded-full bg-white px-4 py-2 text-xs font-bold shadow-sm">
              {teams.length} équipe{teams.length > 1 ? "s" : ""}
            </span>
          </div>

          {loading ? (
            <div className="rounded-2xl bg-white p-6 text-sm text-[#667085] shadow-sm">
              Chargement des équipes...
            </div>
          ) : teams.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
              <div className="text-4xl">
                👥
              </div>

              <p className="mt-4 font-bold">
                Aucune équipe pour le moment
              </p>

              <p className="mt-2 text-sm text-[#667085]">
                Crée ta première équipe ci-dessus.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {teams.map((team, index) => (
                <div
                  key={team.id}
                  className="rounded-2xl bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7f5ef] font-black">
                      {index + 1}
                    </div>

                    <span className="rounded-full bg-[#14213d] px-3 py-1 text-xs font-bold text-white">
                      {team.public_code}
                    </span>
                  </div>

                  <h4 className="mt-5 text-xl font-bold">
                    {team.name}
                  </h4>

                  <p className="mt-2 text-sm text-[#667085]">
                    Code de l'équipe
                  </p>

                  <div className="mt-2 rounded-xl bg-[#f7f5ef] px-4 py-3 text-center text-lg font-black tracking-widest">
                    {team.public_code}
                  </div>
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
          FIRST — Gestion des équipes
        </footer>

      </div>
    </main>
  );
}
