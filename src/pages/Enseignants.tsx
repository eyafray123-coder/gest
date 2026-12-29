import "./Management.css";

import { useEffect, useState, type FormEvent } from "react";
import {
  accountsAPI,
  enseignantsAPI,
  type Account,
  type Enseignant,
} from "../services/soap";
import "./Management.css";

const emptyForm = {
  nom: "",
  prenom: "",
  email: "",
  specialite: "",
};

export default function Enseignants() {
  const [enseignants, setEnseignants] = useState<Enseignant[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountFor, setAccountFor] = useState<Enseignant | null>(null);
  const [accountEmail, setAccountEmail] = useState("");
  const [accountPassword, setAccountPassword] = useState("");
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadEnseignants() {
    try {
      setLoading(true);
      setError("");
      const [data, accountsData] = await Promise.all([
        enseignantsAPI.getAll(),
        accountsAPI.getAll(),
      ]);
      setEnseignants(data);
      setAccounts(accountsData);
    } catch (err) {
      console.error(err);
      setError("Impossible de charger les enseignants.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void Promise.resolve().then(loadEnseignants);
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  }

  function openAddForm() {
    setEditingId(null);
    setFormData(emptyForm);
    setError("");
    setShowForm(true);
  }

  function openEditForm(enseignant: Enseignant) {
    setEditingId(enseignant.id);
    setFormData({
      nom: enseignant.nom,
      prenom: enseignant.prenom,
      email: enseignant.email,
      specialite: enseignant.specialite ?? "",
    });
    setError("");
    setShowForm(true);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!formData.nom.trim() || !formData.prenom.trim() || !formData.email.trim()) {
      setError("Veuillez remplir le nom, le prénom et l'email.");
      return;
    }

    try {
      setLoading(true);

      if (editingId !== null) {
        await enseignantsAPI.update(editingId, formData);
        alert("Enseignant modifié avec succès !");
      } else {
        await enseignantsAPI.add(formData);
        alert("Enseignant ajouté avec succès !");
      }

      setShowForm(false);
      setEditingId(null);
      setFormData(emptyForm);
      await loadEnseignants();
    } catch (err) {
      console.error("Erreur SOAP enseignant :", err);
      setError(err instanceof Error ? err.message : "L'enregistrement a échoué. Vérifiez le serveur SOAP.");
    } finally {
      setLoading(false);
    }
  }

  function openAccountForm(enseignant: Enseignant) {
    setAccountFor(enseignant);
    setAccountEmail(enseignant.email);
    setAccountPassword("");
    setShowForm(false);
    setError("");
  }

  async function handleCreateAccount(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!accountFor) return;
    setError("");
    try {
      setLoading(true);
      await accountsAPI.create({
        role: "teacher",
        email: accountEmail.trim(),
        password: accountPassword,
        linked_id: accountFor.id,
      });
      alert("Compte enseignant créé avec succès !");
      setAccountFor(null);
      setAccountPassword("");
      await loadEnseignants();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "La création du compte a échoué.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteAccount(accountId: number) {
    if (!window.confirm("Supprimer le compte de connexion de cet enseignant ?")) return;
    try {
      setLoading(true);
      await accountsAPI.delete(accountId);
      await loadEnseignants();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "La suppression du compte a échoué.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Voulez-vous vraiment supprimer cet enseignant ?")) return;

    try {
      setLoading(true);
      await enseignantsAPI.delete(id);
      await loadEnseignants();
      alert("Enseignant supprimé avec succès !");
    } catch (err) {
      console.error(err);
      setError("La suppression a échoué.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="management-page">
      <div className="management-header">
        <div>
          <h2>Gestion des enseignants</h2>
          <p>Ajouter, modifier et gérer les enseignants.</p>
        </div>

        <button className="primary-btn" type="button" onClick={openAddForm}>
          + Ajouter un enseignant
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      {showForm && (
        <form className="management-form" onSubmit={handleSubmit}>
          <h3>{editingId !== null ? "Modifier l'enseignant" : "Ajouter un enseignant"}</h3>

          <div className="form-grid">
            <input name="nom" placeholder="Nom" value={formData.nom}
              onChange={handleChange} required />
            <input name="prenom" placeholder="Prénom" value={formData.prenom}
              onChange={handleChange} required />
            <input name="email" type="email" placeholder="Email" value={formData.email}
              onChange={handleChange} required />
            <input name="specialite" placeholder="Spécialité" value={formData.specialite}
              onChange={handleChange} />
          </div>

          <div className="form-actions">
            <button className="primary-btn" type="submit" disabled={loading}>
              {loading ? "Enregistrement..." : editingId !== null ? "Enregistrer les modifications" : "Ajouter"}
            </button>
            <button className="secondary-btn" type="button"
              onClick={() => setShowForm(false)}>
              Annuler
            </button>
          </div>
        </form>
      )}

      {accountFor && (
        <form className="management-form" onSubmit={handleCreateAccount}>
          <h3>Créer un compte pour {accountFor.prenom} {accountFor.nom}</h3>
          <div className="form-grid">
            <input type="email" placeholder="Email de connexion" value={accountEmail}
              onChange={(event) => setAccountEmail(event.target.value)}
              autoComplete="off" required />
            <input type="password" placeholder="Mot de passe" value={accountPassword}
              onChange={(event) => setAccountPassword(event.target.value)}
              autoComplete="new-password" required />
          </div>
          <p className="form-hint">
            Mot de passe : 12 caractères minimum, avec majuscule, minuscule, chiffre et symbole.
          </p>
          <div className="form-actions">
            <button className="primary-btn" type="submit" disabled={loading}>
              {loading ? "Création..." : "Créer le compte"}
            </button>
            <button className="secondary-btn" type="button"
              onClick={() => setAccountFor(null)}>
              Annuler
            </button>
          </div>
        </form>
      )}

      <div className="table-container">
        <h3>Liste des enseignants</h3>

        {loading && <p>Chargement...</p>}

        <table className="management-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom</th>
              <th>Prénom</th>
              <th>Email</th>
              <th>Spécialité</th>
              <th>Compte</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {enseignants.map((enseignant) => (
              <tr key={enseignant.id}>
                <td>{enseignant.id}</td>
                <td>{enseignant.nom}</td>
                <td>{enseignant.prenom}</td>
                <td>{enseignant.email}</td>
                <td>{enseignant.specialite || "—"}</td>
                <td>
                  {(() => {
                    const account = accounts.find(
                      (item) => item.enseignant_id === enseignant.id
                    );
                    return account ? (
                      <>
                        <span>{account.email}</span>{" "}
                        <button className="delete-btn" type="button"
                          onClick={() => handleDeleteAccount(account.id)}>
                          Retirer
                        </button>
                      </>
                    ) : (
                      <button className="edit-btn" type="button"
                        onClick={() => openAccountForm(enseignant)}>
                        Créer un compte
                      </button>
                    );
                  })()}
                </td>
                <td>
                  <button className="edit-btn" type="button"
                    onClick={() => openEditForm(enseignant)}>Modifier</button>
                  <button className="delete-btn" type="button"
                    onClick={() => handleDelete(enseignant.id)}>Supprimer</button>
                </td>
              </tr>
            ))}

            {!loading && enseignants.length === 0 && (
              <tr><td colSpan={7}>Aucun enseignant trouvé.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}