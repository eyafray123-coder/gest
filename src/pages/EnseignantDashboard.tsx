import "./AdminDashboard.css";
import "./Management.css";
import { useEffect, useState } from "react";
import LuxuryIcon from "../components/LuxuryIcon";
import Notes from "./Notes";
import { matieresAPI, type Matiere } from "../services/soap";

interface EnseignantDashboardProps {
  email: string;
  onLogout: () => void;
}

function MesMatieres() {
  const [matieres, setMatieres] = useState<Matiere[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    matieresAPI
      .getAll()
      .then((data) => {
        if (active) setMatieres(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Impossible de charger vos matières.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="management-page">
      <div className="management-header">
        <div>
          <h2>Mes matières</h2>
          <p>Les matières qui vous sont attribuées par l'administration.</p>
        </div>
      </div>

      {error && <p className="error-message" role="alert">{error}</p>}

      <div className="table-container">
        <h3>Liste de mes matières</h3>
        {loading && <p>Chargement...</p>}
        <div className="management-table-wrapper">
          <table className="management-table">
            <thead>
              <tr>
                <th>Matière</th>
                <th>Coefficient</th>
              </tr>
            </thead>
            <tbody>
              {matieres.map((matiere) => (
                <tr key={matiere.id}>
                  <td>{matiere.nom}</td>
                  <td>{Number(matiere.coefficient)}</td>
                </tr>
              ))}
              {!loading && !error && matieres.length === 0 && (
                <tr>
                  <td colSpan={2}>
                    Aucune matière ne vous est attribuée pour le moment.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function EnseignantDashboard({ email, onLogout }: EnseignantDashboardProps) {
  const [activePage, setActivePage] = useState<"matieres" | "notes">("matieres");

  return (
    <div className="admin-dashboard">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-symbol"><LuxuryIcon name="brand" size={22} /></span>
          <h2>Espace <strong>Enseignant</strong></h2>
        </div>

        <nav>
          <button type="button" aria-current={activePage === "matieres" ? "page" : undefined}
            onClick={() => setActivePage("matieres")}>
            <LuxuryIcon name="subjects" /><span>Mes matières</span>
          </button>
          <button type="button" aria-current={activePage === "notes" ? "page" : undefined}
            onClick={() => setActivePage("notes")}>
            <LuxuryIcon name="grades" /><span>Notes</span>
          </button>
        </nav>

        <button className="logout-button" onClick={onLogout}>
          <LuxuryIcon name="logout" size={19} />
          <span>Déconnexion</span>
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>Bienvenue</h1>
            <p>Gérez les notes de vos matières.</p>
          </div>
          <div className="admin-profile">
            <LuxuryIcon name="teacher" size={18} />
            <span>{email}</span>
          </div>
        </header>

        {activePage === "matieres" ? <MesMatieres /> : <Notes />}
      </main>
    </div>
  );
}

export default EnseignantDashboard;