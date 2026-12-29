import { useEffect, useState, type FormEvent } from "react";
import {
  etudiantsAPI,
  matieresAPI,
  notesAPI,
  type Etudiant,
  type EvaluationType,
  type Matiere,
  type Note,
} from "../services/soap";
import "./Management.css";

const emptyForm = {
  etudiant_id: "",
  matiere_id: "",
  evaluation_type: "oral" as EvaluationType | "",
  note: "",
};

const evaluationLabels: Record<EvaluationType, string> = {
  oral: "Oral",
  tp: "TP",
  td: "TD",
};

function getEvaluationType(value: string): EvaluationType | "" {
  if (value === "oral" || value === "tp" || value === "td") return value;
  return "";
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Erreur inconnue.";
}

export default function Notes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [etudiants, setEtudiants] = useState<Etudiant[]>([]);
  const [matieres, setMatieres] = useState<Matiere[]>([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");
    const [notesResult, studentsResult, subjectsResult] = await Promise.allSettled([
      notesAPI.getAll(),
      etudiantsAPI.getAll(),
      matieresAPI.getAll(),
    ]);

    const errors: string[] = [];
    if (notesResult.status === "fulfilled") {
      setNotes(notesResult.value);
    } else {
      console.error("Erreur de chargement des notes :", notesResult.reason);
      errors.push(`Notes : ${getErrorMessage(notesResult.reason)}`);
    }

    if (studentsResult.status === "fulfilled") {
      setEtudiants(studentsResult.value);
    } else {
      console.error("Erreur de chargement des étudiants :", studentsResult.reason);
      errors.push(`Étudiants : ${getErrorMessage(studentsResult.reason)}`);
    }

    if (subjectsResult.status === "fulfilled") {
      setMatieres(subjectsResult.value);
    } else {
      console.error("Erreur de chargement des matières :", subjectsResult.reason);
      errors.push(`Matières : ${getErrorMessage(subjectsResult.reason)}`);
    }

    setError(errors.join(" "));
    setLoading(false);
  }

  useEffect(() => {
    void Promise.resolve().then(loadData);
  }, []);

  function resetForm() {
    setEditingId(null);
    setFormData(emptyForm);
    setShowForm(false);
  }

  function openEditForm(note: Note) {
    setEditingId(note.id);
    setFormData({
      etudiant_id: String(note.etudiant_id),
      matiere_id: String(note.matiere_id),
      evaluation_type: note.evaluation_type ?? "",
      note: String(note.note),
    });
    setError("");
    setShowForm(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const grade = Number(formData.note);
    if (!formData.etudiant_id || !formData.matiere_id ||
        !Number.isFinite(grade) || grade < 0 || grade > 20) {
      setError("Sélectionnez un étudiant, une matière et une note entre 0 et 20.");
      return;
    }
    if (editingId === null && !formData.evaluation_type) {
      setError("Choisissez le type d'évaluation : oral, TP ou TD.");
      return;
    }

    const payload = {
      etudiant_id: Number(formData.etudiant_id),
      matiere_id: Number(formData.matiere_id),
      evaluation_type: formData.evaluation_type,
      note: grade,
    };

    try {
      setLoading(true);
      if (editingId === null) {
        await notesAPI.add(payload);
      } else {
        await notesAPI.update(editingId, payload);
      }
      resetForm();
      await loadData();
    } catch (err) {
      console.error("Erreur SOAP note :", err);
      setError(err instanceof Error ? err.message : "L'enregistrement de la note a échoué.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Voulez-vous vraiment supprimer cette note ?")) return;
    try {
      setLoading(true);
      await notesAPI.delete(id);
      await loadData();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "La suppression a échoué.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="management-page">
      <div className="management-header">
        <div>
          <h2>Gestion des notes</h2>
          <p>Enregistrer et modifier les notes sur 20.</p>
        </div>
        <button
          className="primary-btn"
          type="button"
          onClick={() => {
            setEditingId(null);
            setFormData(emptyForm);
            setError("");
            setShowForm(true);
          }}
        >
          + Ajouter une note
        </button>
      </div>

      {error && <p className="error-message" role="alert">{error}</p>}

      {showForm && (
        <form className="management-form" onSubmit={handleSubmit}>
          <h3>{editingId === null ? "Ajouter une note" : "Modifier la note"}</h3>
          <div className="form-grid">
            <select
              aria-label="Étudiant"
              value={formData.etudiant_id}
              onChange={(event) =>
                setFormData((previous) => ({
                  ...previous,
                  etudiant_id: event.target.value,
                }))
              }
              required
            >
              <option value="">Choisir un étudiant</option>
              {etudiants.map((etudiant) => (
                <option key={etudiant.id} value={etudiant.id}>
                  {etudiant.nom} {etudiant.prenom}
                </option>
              ))}
            </select>

            <select
              aria-label="Matière"
              value={formData.matiere_id}
              onChange={(event) =>
                setFormData((previous) => ({
                  ...previous,
                  matiere_id: event.target.value,
                }))
              }
              required
            >
              <option value="">Choisir une matière</option>
              {matieres.map((matiere) => (
                <option key={matiere.id} value={matiere.id}>
                  {matiere.nom}
                </option>
              ))}
            </select>

            <select
              aria-label="Type d'évaluation"
              value={formData.evaluation_type}
              onChange={(event) =>
                setFormData((previous) => ({
                  ...previous,
                  evaluation_type: getEvaluationType(event.target.value),
                }))
              }
              disabled={editingId !== null}
              required={editingId === null}
            >
              <option value="">Choisir oral, TP ou TD</option>
              <option value="oral">Oral</option>
              <option value="tp">TP</option>
              <option value="td">TD</option>
            </select>

            <input
              type="number"
              min="0"
              max="20"
              step="0.01"
              placeholder="Note sur 20"
              value={formData.note}
              onChange={(event) =>
                setFormData((previous) => ({
                  ...previous,
                  note: event.target.value,
                }))
              }
              required
            />
          </div>
          <p className="form-hint">
            Une note par étudiant, matière et type. Une nouvelle saisie du même type remplace la note existante.
          </p>
          <div className="form-actions">
            <button className="primary-btn" type="submit" disabled={loading}>
              {loading ? "Enregistrement..." : "Enregistrer"}
            </button>
            <button className="secondary-btn" type="button" onClick={resetForm}>
              Annuler
            </button>
          </div>
        </form>
      )}

      <div className="table-container">
        <h3>Liste des notes</h3>
        {loading && <p>Chargement...</p>}
        <div className="management-table-wrapper">
          <table className="management-table">
            <thead>
              <tr>
                <th>Étudiant</th>
                <th>Matière</th>
                <th>Évaluation</th>
                <th>Note / 20</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {notes.map((note) => (
                <tr key={note.id}>
                  <td>{note.etudiant_nom} {note.etudiant_prenom}</td>
                  <td>{note.matiere_nom}</td>
                  <td>{note.evaluation_type
                    ? evaluationLabels[note.evaluation_type]
                    : "Note antérieure"}</td>
                  <td>{Number(note.note).toFixed(2)}</td>
                  <td>
                    <button type="button" onClick={() => openEditForm(note)}>
                      Modifier
                    </button>
                    <button type="button" onClick={() => handleDelete(note.id)}>
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && notes.length === 0 && (
                <tr><td colSpan={5}>Aucune note enregistrée.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
