import { useEffect, useState } from "react";
import {
  studentAPI,
  type StudentDashboardData,
} from "../services/soap";
import {
  buildStudentResults,
  calculateWeightedAverage,
  createStudentWorkbook,
} from "../services/studentExcel";
import "./StudentDashboard.css";

interface StudentDashboardProps {
  email: string;
  onLogout: () => void;
}

export default function StudentDashboard({
  email,
  onLogout,
}: StudentDashboardProps) {
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    studentAPI.getDashboard()
      .then((dashboard) => {
        if (active) setData(dashboard);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error
            ? err.message
            : "Impossible de charger votre tableau de bord.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const subjectResults = data ? buildStudentResults(data.notes) : [];
  const weightedAverage = calculateWeightedAverage(subjectResults);
  const evaluatedSubjects = subjectResults.filter((subject) => subject.average !== null);
  const evaluationCount = data?.notes.filter((note) => note.evaluation_type !== null).length ?? 0;
  const legacyNotes = data?.notes.filter((note) => note.evaluation_type === null) ?? [];

  async function downloadExcel() {
    if (!data) return;

    setError("");
    try {
      const workbook = createStudentWorkbook(data, subjectResults, weightedAverage);
      const buffer = new ArrayBuffer(workbook.byteLength);
      new Uint8Array(buffer).set(workbook);
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const studentName = `${data.student.prenom}-${data.student.nom}`
        .replace(/[^a-zA-Z0-9_-]+/g, "-")
        .toLowerCase();
      link.href = url;
      link.download = `releve-notes-${studentName || data.student.id}.xlsx`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (err) {
      console.error("Erreur d'export Excel :", err);
      setError(err instanceof Error
        ? err.message
        : "Impossible de générer le fichier Excel.");
    }
  }

  return (
    <main className="student-dashboard">
      <header className="student-dashboard-header">
        <div>
          <h1>Mon espace étudiant</h1>
          <p>Consultez vos évaluations et vos résultats.</p>
        </div>
        <div className="student-account">
          <span>{email}</span>
          <button type="button" onClick={onLogout}>Déconnexion</button>
        </div>
      </header>

      {loading && <p role="status">Chargement de votre espace...</p>}
      {error && <p className="student-dashboard-error" role="alert">{error}</p>}

      {data && (
        <>
          <section className="student-welcome">
            <h2>Bonjour {data.student.prenom} {data.student.nom}</h2>
            <p>Classe : {data.student.classe}</p>
          </section>

          <section className="student-summary" aria-label="Résumé des résultats">
            <article className="student-summary-card">
              <span>Moyenne générale pondérée</span>
              <strong>
                {weightedAverage === null ? "—" : `${weightedAverage.toFixed(2)} / 20`}
              </strong>
            </article>
            <article className="student-summary-card">
              <span>Matières évaluées</span>
              <strong>{evaluatedSubjects.length}</strong>
            </article>
            <article className="student-summary-card">
              <span>Évaluations renseignées</span>
              <strong>{evaluationCount}</strong>
            </article>
          </section>

          <section className="student-grades">
            <div className="student-grades-header">
              <div>
                <h2>Mes résultats par matière</h2>
                <p>Oral, travaux pratiques et travaux dirigés.</p>
              </div>
              <button
                className="student-export"
                type="button"
                onClick={downloadExcel}
                disabled={loading}
              >
                Télécharger Excel
              </button>
            </div>
            {subjectResults.length > 0 ? (
              <div className="student-grades-table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Matière</th>
                      <th>Coeff.</th>
                      <th>Oral / 20</th>
                      <th>TP / 20</th>
                      <th>TD / 20</th>
                      <th>Moyenne / 20</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjectResults.map((subject) => (
                      <tr key={subject.id}>
                        <th scope="row">{subject.name}</th>
                        <td>{subject.coefficient}</td>
                        <td>{subject.grades.oral?.toFixed(2) ?? "—"}</td>
                        <td>{subject.grades.tp?.toFixed(2) ?? "—"}</td>
                        <td>{subject.grades.td?.toFixed(2) ?? "—"}</td>
                        <td>{subject.average?.toFixed(2) ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p>Aucune évaluation n’a encore été publiée.</p>
            )}
            <p className="student-calculation">
              La moyenne d’une matière utilise les notes disponibles; la moyenne générale
              est pondérée par les coefficients des matières évaluées.
            </p>

            {legacyNotes.length > 0 && (
              <div className="student-legacy-notes">
                <h3>Notes antérieures</h3>
                <p>
                  Ces notes n’ont pas de catégorie Oral, TP ou TD et ne sont donc pas
                  incluses dans les moyennes.
                </p>
                <ul>
                  {legacyNotes.map((note) => (
                    <li key={note.id}>
                      <span>{note.matiere_nom}</span>
                      <strong>{Number(note.note).toFixed(2)} / 20</strong>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
