-- Step 2: link login accounts to teacher / student records.
-- Run this ONCE on an existing gestion_etudiants database.
USE gestion_etudiants;

ALTER TABLE users
  ADD COLUMN enseignant_id INT NULL AFTER role,
  ADD COLUMN etudiant_id INT NULL AFTER enseignant_id,
  ADD UNIQUE KEY uq_users_enseignant (enseignant_id),
  ADD UNIQUE KEY uq_users_etudiant (etudiant_id),
  ADD CONSTRAINT fk_users_enseignant
    FOREIGN KEY (enseignant_id) REFERENCES enseignants (id) ON DELETE CASCADE,
  ADD CONSTRAINT fk_users_etudiant
    FOREIGN KEY (etudiant_id) REFERENCES etudiants (id) ON DELETE CASCADE;