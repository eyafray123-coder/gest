import { useEffect, useState, type FormEvent } from "react";
import RoleCard from "./components/RoleCard";
import LuxuryIcon from "./components/LuxuryIcon";
import AdminDashboard from "./pages/AdminDashboard";
import EnseignantDashboard from "./pages/EnseignantDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import { authAPI, type AuthenticatedUser, type UserRole } from "./services/soap";
import "./App.css";

const roleLabels: Record<UserRole, string> = {
  admin: "Administrateur",
  teacher: "Enseignant",
  student: "Étudiant",
};

function App() {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    authAPI.current()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((err: unknown) => {
        console.error("Impossible de vérifier la session :", err);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedRole) return;

    setError("");
    setLoading(true);
    try {
      const authenticatedUser = await authAPI.login(
        email.trim(),
        password,
        selectedRole
      );
      setUser(authenticatedUser);
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connexion impossible.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await authAPI.logout();
      setUser(null);
      setSelectedRole(null);
      setEmail("");
      setPassword("");
      setError("");
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "La déconnexion a échoué.");
    }
  }

  if (user?.role === "admin") {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  if (user?.role === "teacher") {
    return <EnseignantDashboard email={user.email} onLogout={handleLogout} />;
  }

  if (user?.role === "student") {
    return <StudentDashboard email={user.email} onLogout={handleLogout} />;
  }

  if (selectedRole) {
    return (
      <div className="login-page">
        <div className="login-layout">
          <aside className="login-story">
            <div className="login-brand">
              <span className="brand-symbol"><LuxuryIcon name="brand" size={22} /></span>
              <span>GESTION <strong>ACADÉMIQUE</strong></span>
            </div>
            <div className="login-story-content">
              <span className="eyebrow"><i /> ESPACE PERSONNEL</span>
              <h2>Le savoir<br />à portée de <em>main.</em></h2>
              <p>Un accès privilégié à votre parcours, vos outils et vos résultats.</p>
              <div className="login-story-seal"><LuxuryIcon name="seal" size={58} /></div>
            </div>
          </aside>

          <section className="login-card">
            <span className="login-step">01 / AUTHENTIFICATION</span>
            <h1>Connexion</h1>
            <p className="login-role">Espace {roleLabels[selectedRole]}</p>

            <form onSubmit={handleLogin}>
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                placeholder="Entrez votre email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                required
              />

              <label htmlFor="login-password">Mot de passe</label>
              <input
                id="login-password"
                type="password"
                placeholder="Entrez votre mot de passe"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />

              {error && <p className="error-message" role="alert">{error}</p>}
              <button type="submit" disabled={loading}>
                {loading ? "Connexion..." : "Se connecter"}
                <LuxuryIcon name="arrow" size={18} />
              </button>
            </form>

            <button
              className="back-button"
              type="button"
              onClick={() => {
                setSelectedRole(null);
                setEmail("");
                setPassword("");
                setError("");
              }}
            >
              Retour aux espaces
            </button>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="home-page">
      <div className="home-shell">
        <header className="home-topbar">
          <div className="brand-lockup">
            <span className="brand-symbol"><LuxuryIcon name="brand" size={22} /></span>
            <span>GESTION <strong>ACADÉMIQUE</strong></span>
          </div>
          <span className="topbar-note">PORTAIL UNIVERSITAIRE <i /></span>
        </header>

        <main>
          <section className="home-hero">
            <div className="hero-copy">
              <span className="eyebrow"><i /> APPRENDRE · ÉVOLUER · RÉUSSIR</span>
              <h1>Le savoir mérite<br />un bel <em>écrin.</em></h1>
              <p>Un espace pensé pour accompagner chaque parcours académique, avec clarté et distinction.</p>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="hero-orbit hero-orbit-outer" />
              <div className="hero-orbit hero-orbit-inner" />
              <div className="hero-seal"><LuxuryIcon name="seal" size={76} /></div>
              <span className="hero-art-label">CONNAISSANCE<br />&amp; AVENIR</span>
              <span className="hero-art-index">01 — 03</span>
            </div>
          </section>

          <section className="portal-section">
            <div className="portal-heading">
              <div>
                <span className="section-index">01 / VOS ESPACES</span>
                <h2 className="section-title">Choisissez votre espace</h2>
              </div>
              <p>Un portail. Des parcours singuliers.</p>
            </div>
            <div className="roles-container">
              <RoleCard
                title="Administrateur"
                description="Pilotez les étudiants, les enseignants et l’organisation académique."
                icon="admin"
                index="01"
                onClick={() => setSelectedRole("admin")}
              />
              <RoleCard
                title="Enseignant"
                description="Retrouvez vos matières et accompagnez la progression des étudiants."
                icon="teacher"
                index="02"
                onClick={() => setSelectedRole("teacher")}
              />
              <RoleCard
                title="Étudiant"
                description="Consultez vos notes, votre moyenne et le fil de votre réussite."
                icon="student"
                index="03"
                onClick={() => setSelectedRole("student")}
              />
            </div>
          </section>

          <footer className="home-footer">
            <span>GESTION ACADÉMIQUE</span>
            <span>UN ESPACE POUR CHAQUE AMBITION</span>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default App;