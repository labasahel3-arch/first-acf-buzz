"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { supabase } from "@/lib2/supabase";

type Team = {
  id: number;
  name: string;
  public_code: string;
};

export default function QrCodes() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function chargerEquipes() {
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase
      .from("teams")
      .select("id, name, public_code")
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Erreur chargement équipes :", error);
      setMessage(`Erreur : ${error.message}`);
      setLoading(false);
      return;
    }

    setTeams(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    chargerEquipes();
  }, []);

  function obtenirLienEquipe(code: string) {
    if (typeof window === "undefined") {
      return "";
    }

    return `${window.location.origin}/participant?team=${code}`;
  }

  async function copierLien(lien: string) {
    try {
      await navigator.clipboard.writeText(lien);
      setMessage("Lien copié !");
    } catch (error) {
      console.error("Erreur copie lien :", error);
      setMessage("Impossible de copier le lien.");
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f5ef] text-[#14213d]">
      <div className="mx-auto min-h-screen max-w-6xl px-6 py-8">

        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-black">
              QR codes
            </h1>

            <p className="mt-2 text-sm text-[#667085]">
              Chaque équipe possède son propre QR code. Les participants
              pourront le scanner avec leur téléphone pour rejoindre leur
              équipe.
            </p>
          </div>

          <div className="rounded-full bg-[#14213d] px-4 py-2 text-xs font-bold text-white">
            ACF BUZZ
          </div>
        </header>

        {message && (
          <div className="mt-6 rounded-xl bg-white px-4 py-3 text-sm font-semibold shadow-sm">
            {message}
          </div>
        )}

        {loading ? (
          <div className="mt-10 rounded-2xl bg-white p-8 text-center shadow-sm">
            Chargement des équipes...
          </div>
        ) : teams.length === 0 ? (
          <div className="mt-10 rounded-2xl bg-white p-8 text-center shadow-sm">
            <p className="font-bold">
              Aucune équipe
            </p>

            <p className="mt-2 text-sm text-[#667085]">
              Créez d'abord une équipe pour générer son QR code.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {teams.map((team, index) => {
              const teamLink = obtenirLienEquipe(team.public_code);

              return (
                <div
                  key={team.id}
                  className="rounded-2xl bg-white p-6 text-center shadow-sm"
                >
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7f5ef] text-sm font-black">
                    {index + 1}
                  </div>

                  <h2 className="mt-5 text-xl font-black">
                    {team.name}
                  </h2>

                  <p className="mt-2 text-xs text-[#667085]">
                    Code de l'équipe
                  </p>

                  <div className="mt-2 rounded-xl bg-[#f7f5ef] px-4 py-3 font-black tracking-[0.25em]">
                    {team.public_code}
                  </div>

                  <div className="mx-auto mt-5 flex w-fit items-center justify-center rounded-xl border border-black/5 bg-white p-3 shadow-sm">
                    <QRCodeSVG
                      value={teamLink}
                      size={180}
                      level="M"
                    />
                  </div>

                  <p className="mt-4 text-xs text-[#667085]">
                    Scannez ce QR code pour rejoindre l'équipe.
                  </p>

                  <div className="mt-4 rounded-xl bg-[#f7f5ef] px-3 py-3 text-left">
                    <p className="break-all text-xs leading-5 text-[#667085]">
                      {teamLink}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => copierLien(teamLink)}
                    className="mt-3 w-full rounded-xl bg-[#14213d] px-4 py-3 text-sm font-bold text-white transition hover:opacity-90"
                  >
                    Copier le lien
                  </button>
                </div>
              );
            })}

          </div>
        )}

        <footer className="mt-16 border-t border-black/5 py-6 text-center text-xs text-[#667085]">
          FIRST — QR codes
        </footer>

      </div>
    </main>
  );
}