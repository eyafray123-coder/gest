
import "./AdminDashboard.css";
import { useEffect, useState } from "react";
import LuxuryIcon from "../components/LuxuryIcon";
import {
  adminAPI,
  enseignantsAPI,
  etudiantsAPI,
  matieresAPI,
  type LoginHistoryEntry,
  type UserRole,
} from "../services/soap";
import Etudiants from "./Etudiants";
import Enseignants from "./Enseignants";
import Matieres from "./Matieres";
import Notes from "./Notes";
interface AdminDashboardProps {
  onLogout: () => void;
}

function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [activePage, setActivePage] = useState("dashboard");
  const [counts, setCounts] = useState<{
    students: number;
    teachers: number;
    subjects: number;
  } | null>(null);
  const [countsLoading, setCountsLoading] = useState(true);
  const [countsError, setCountsError] = useState("");

  useEffect(() => {
    if (activePage !== "dashboard") return;

    let active = true;
    Promise.all([
      etudiantsAPI.getAll(),
      enseignantsAPI.getAll(),
      matieresAPI.getAll(),
    ])
      .then(([students, teachers, subjects]) => {
        if (active) {
          setCounts({
            students: students.length,
            teachers: teachers.length,
            subjects: subjects.length,
          });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setCounts(null);
          setCountsError(error instanceof Error
            ? error.message
            : "Impossible de charger les statistiques.");
        }
      })
      .finally(() => {
        if (active) setCountsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activePage]);

  function navigateTo(page: string) {
    if (page === "dashboard" && activePage !== "dashboard") {
      setCountsLoading(true);
      setCountsError("");
    }
    setActivePage(page);
  }

  function renderPage() {
    switch (activePage) {
      case "etudiants":
        return <Etudiants />;
      case "enseignants":
        return <Enseignants />;
      case "matieres":
        return <Matieres />;
      case "notes":
        return <Notes />;
      case "historique":
        return <LoginHistory />;
      default:
        return (
          <>
            <header className="admin-header">
              <div>
                <h1>Tableau de bord</h1>
                <p>Bienvenue dans votre espace administrateur</p>
              </div>
              <div className="admin-profile">
                <LuxuryIcon name="admin" size={18} />
                <span>Administrateur</span>
              </div>
            </header>

            <section
              className="statistics"
              aria-busy={countsLoading}
              aria-live="polite"
            >
              <div className="stat-card">
                <h3><LuxuryIcon name="students" size={19} /><span>Étudiants</span></h3>
                <p className="stat-number">
                  {countsLoading ? "…" : counts?.students ?? "—"}
                </p>
                <span>Nombre total d'étudiants</span>
              </div>
              <div className="stat-card">
                <h3><LuxuryIcon name="teachers" size={19} /><span>Enseignants</span></h3>
                <p className="stat-number">
                  {countsLoading ? "…" : counts?.teachers ?? "—"}
                </p>
                <span>Nombre total d'enseignants</span>
              </div>
              <div className="stat-card">
                <h3><LuxuryIcon name="subjects" size={19} /><span>Matières</span></h3>
                <p className="stat-number">
                  {countsLoading ? "…" : counts?.subjects ?? "—"}
                </p>
                <span>Nombre total de matières</span>
              </div>
              {countsError && (
                <p className="statistics-error" role="alert">{countsError}</p>
              )}
            </section>

            <section className="quick-actions">
              <h2>Gestion académique</h2>
              <p>Gérez facilement les informations de votre établissement.</p>
              <div className="action-buttons">
                <button onClick={() => navigateTo("etudiants")}>
                  <LuxuryIcon name="students" size={18} /> Ajouter un étudiant
                </button>
                <button onClick={() => navigateTo("enseignants")}>
                  <LuxuryIcon name="teachers" size={18} /> Ajouter un enseignant
                </button>
                <button onClick={() => navigateTo("matieres")}>
                  <LuxuryIcon name="subjects" size={18} /> Ajouter une matière
                </button>
              </div>
            </section>

            <section className="recent-activity">
              <h2>Activités récentes</h2>
              <div className="activity-item">
                <LuxuryIcon name="seal" size={20} />
                <p>Aucune activité récente.</p>
              </div>
            </section>
          </>
        );
    }
  }

  return (
    <div className="admin-dashboard">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-symbol"><LuxuryIcon name="brand" size={22} /></span>
          <h2>Gestion <strong>Académique</strong></h2>
        </div>

        <nav>
          <button type="button" aria-current={activePage === "dashboard" ? "page" : undefined}
            onClick={() => navigateTo("dashboard")}><LuxuryIcon name="dashboard" /><span>Tableau de bord</span></button>
          <button type="button" aria-current={activePage === "etudiants" ? "page" : undefined}
            onClick={() => navigateTo("etudiants")}><LuxuryIcon name="students" /><span>Étudiants</span></button>
          <button type="button" aria-current={activePage === "enseignants" ? "page" : undefined}
            onClick={() => navigateTo("enseignants")}><LuxuryIcon name="teachers" /><span>Enseignants</span></button>
          <button type="button" aria-current={activePage === "matieres" ? "page" : undefined}
            onClick={() => navigateTo("matieres")}><LuxuryIcon name="subjects" /><span>Matières</span></button>
          <button type="button" aria-current={activePage === "notes" ? "page" : undefined}
            onClick={() => navigateTo("notes")}><LuxuryIcon name="grades" /><span>Notes</span></button>
          <button type="button" aria-current={activePage === "historique" ? "page" : undefined}
            onClick={() => navigateTo("historique")}><LuxuryIcon name="seal" /><span>Historique des connexions</span></button>
        </nav>

        <button
          className="logout-button"
          onClick={onLogout}
        >
          <LuxuryIcon name="logout" size={19} />
          <span>Déconnexion</span>
        </button>

      </aside>

      {/* Main content */}
      <main className="admin-main" id="dashboard">
        {renderPage()}
      </main>
    </div>
  );
}

function LoginHistory() {
  const [entries, setEntries] = useState<LoginHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    adminAPI.getLoginHistory()
      .then((history) => {
        if (active) setEntries(history);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error
            ? requestError.message
            : "Impossible de charger l’historique des connexions.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  const roleLabels: Record<UserRole, string> = {
    admin: "Administrateur",
    teacher: "Enseignant",
    student: "Étudiant",
  };

  return (
    <>
      <header className="admin-header">
        <div>
          <h1>Historique des connexions</h1>
          <p>Les 100 dernières connexions réussies de tous les utilisateurs.</p>
        </div>
        <button
          className="history-refresh"
          type="button"
          onClick={() => {
            setLoading(true);
            setError("");
            setRefreshKey((key) => key + 1);
          }}
          disabled={loading}
        >
          Actualiser
        </button>
      </header>

      <section className="login-history" aria-live="polite">
        {loading && <p className="history-message">Chargement de l’historique...</p>}
        {!loading && error && <p className="history-message history-error">{error}</p>}
        {!loading && !error && entries.length === 0 && (
          <p className="history-message">Aucune connexion enregistrée.</p>
        )}
        {!loading && !error && entries.length > 0 && (
          <div className="history-table-wrapper">
            <table className="history-table">
              <thead>
                <tr>
                  <th scope="col">Utilisateur</th>
                  <th scope="col">Rôle</th>
                  <th scope="col">Date et heure</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id}>
                    <td>{entry.email}</td>
                    <td>{roleLabels[entry.role]}</td>
                    <td>{new Date(entry.login_at).toLocaleString("fr-FR")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

export default AdminDashboard;
