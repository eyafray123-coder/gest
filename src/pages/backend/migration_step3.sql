-- Step 3: add one Oral, TP, and TD grade per student and subject.
-- Run this ONCE on an existing gestion_etudiants database.
USE gestion_etudiants;

ALTER TABLE notes
  ADD COLUMN evaluation_type ENUM('oral', 'tp', 'td') NULL DEFAULT NULL AFTER matiere_id,
  ADD UNIQUE KEY uq_notes_student_subject_evaluation
    (etudiant_id, matiere_id, evaluation_type);
