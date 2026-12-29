CREATE DATABASE IF NOT EXISTS gestion_etudiants
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE gestion_etudiants;

CREATE TABLE IF NOT EXISTS etudiants (
  id INT NOT NULL AUTO_INCREMENT,
  nom VARCHAR(120) NOT NULL,
  prenom VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  classe VARCHAR(120) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_etudiants_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS enseignants (
  id INT NOT NULL AUTO_INCREMENT,
  nom VARCHAR(120) NOT NULL,
  prenom VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  specialite VARCHAR(120) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_enseignants_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS matieres (
  id INT NOT NULL AUTO_INCREMENT,
  nom VARCHAR(120) NOT NULL,
  coefficient DECIMAL(5, 2) NOT NULL,
  enseignant_id INT NULL,
  PRIMARY KEY (id),
  CONSTRAINT chk_matieres_coefficient CHECK (coefficient > 0),
  CONSTRAINT fk_matieres_enseignants
    FOREIGN KEY (enseignant_id) REFERENCES enseignants (id)
    ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notes (
  id INT NOT NULL AUTO_INCREMENT,
  etudiant_id INT NOT NULL,
  matiere_id INT NOT NULL,
  evaluation_type ENUM('oral', 'tp', 'td') NULL DEFAULT NULL,
  note DECIMAL(4, 2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_notes_student_subject_evaluation
    (etudiant_id, matiere_id, evaluation_type),
  CONSTRAINT chk_notes_note CHECK (note >= 0 AND note <= 20),
  CONSTRAINT fk_notes_etudiants
    FOREIGN KEY (etudiant_id) REFERENCES etudiants (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_notes_matieres
    FOREIGN KEY (matiere_id) REFERENCES matieres (id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
  id INT NOT NULL AUTO_INCREMENT,
  email VARCHAR(254) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'teacher', 'student') NOT NULL,
  enseignant_id INT NULL,
  etudiant_id INT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  UNIQUE KEY uq_users_enseignant (enseignant_id),
  UNIQUE KEY uq_users_etudiant (etudiant_id),
  CONSTRAINT fk_users_enseignant
    FOREIGN KEY (enseignant_id) REFERENCES enseignants (id) ON DELETE CASCADE,
  CONSTRAINT fk_users_etudiant
    FOREIGN KEY (etudiant_id) REFERENCES etudiants (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS login_history (
  id BIGINT NOT NULL AUTO_INCREMENT,
  email VARCHAR(254) NOT NULL,
  role ENUM('admin', 'teacher', 'student') NOT NULL,
  login_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_login_history_login_at (login_at)
) ENGINE=InnoDB;