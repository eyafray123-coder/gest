-- Step 4: keep a record of successful logins.
-- Run this ONCE on an existing gestion_etudiants database.
USE gestion_etudiants;

CREATE TABLE IF NOT EXISTS login_history (
  id BIGINT NOT NULL AUTO_INCREMENT,
  email VARCHAR(254) NOT NULL,
  role ENUM('admin', 'teacher', 'student') NOT NULL,
  login_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_login_history_login_at (login_at)
) ENGINE=InnoDB;
