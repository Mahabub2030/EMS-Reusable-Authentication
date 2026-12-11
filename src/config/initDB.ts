import bcrypt from "bcryptjs";
import { Pool } from "pg";

const createTablesQuery = `
-- 1. Users (RBAC + Email Verification)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  username VARCHAR(255),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(30) NOT NULL DEFAULT 'employee'
    CHECK (role IN ('super_admin', 'admin', 'hr_manager', 'employee')),
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. OTP Codes (6-digit hashed OTPs for verify_email, login_2fa, reset_password)
CREATE TABLE IF NOT EXISTS user_otps (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  otp_hash TEXT NOT NULL,
  purpose VARCHAR(30) NOT NULL DEFAULT 'verify_email'
    CHECK (purpose IN ('verify_email', 'reset_password', 'login_2fa')),
  attempts INT NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Departments
CREATE TABLE IF NOT EXISTS departments (
  id SERIAL PRIMARY KEY,
  name VARCHAR(80) UNIQUE NOT NULL,
  location VARCHAR(80) NOT NULL
);

-- 4. Employees
CREATE TABLE IF NOT EXISTS employees (
  id SERIAL PRIMARY KEY,
  emp_code VARCHAR(20) UNIQUE NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  iqama_no VARCHAR(20) UNIQUE,
  email VARCHAR(120) UNIQUE NOT NULL,
  role VARCHAR(60) NOT NULL,
  department_id INT REFERENCES departments(id) ON DELETE SET NULL,
  base_salary NUMERIC(10, 2) NOT NULL CHECK (base_salary > 0),
  status VARCHAR(20) NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'on_leave', 'resigned')),
  joined_at DATE NOT NULL DEFAULT CURRENT_DATE
);

-- 5. Attendance
CREATE TABLE IF NOT EXISTS attendance (
  id SERIAL PRIMARY KEY,
  employee_id INT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  work_date DATE NOT NULL,
  check_in TIME,
  check_out TIME,
  overtime_hours NUMERIC(4, 2) NOT NULL DEFAULT 0,
  attendance_status VARCHAR(20) NOT NULL DEFAULT 'present'
    CHECK (attendance_status IN ('present', 'absent', 'late', 'leave')),
  UNIQUE (employee_id, work_date)
);

-- 6. Salaries
CREATE TABLE IF NOT EXISTS salaries (
  id SERIAL PRIMARY KEY,
  employee_id INT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  pay_month DATE NOT NULL,
  bonus NUMERIC(10, 2) NOT NULL DEFAULT 0,
  deductions NUMERIC(10, 2) NOT NULL DEFAULT 0,
  net_paid NUMERIC(10, 2) NOT NULL,
  paid_status VARCHAR(20) NOT NULL DEFAULT 'unpaid'
    CHECK (paid_status IN ('paid', 'unpaid')),
  UNIQUE (employee_id, pay_month)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_user_otps_lookup ON user_otps(user_id, purpose, expires_at);
CREATE INDEX IF NOT EXISTS idx_employees_dept_status ON employees(department_id, status);

-- DB Guard: Prevent deleting the last super_admin
CREATE OR REPLACE FUNCTION fn_prevent_last_super_admin_delete()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  remaining_super_admins INT;
BEGIN
  IF OLD.role = 'super_admin' THEN
    SELECT COUNT(*) INTO remaining_super_admins
    FROM users
    WHERE role = 'super_admin' AND id <> OLD.id;

    IF remaining_super_admins = 0 THEN
      RAISE EXCEPTION 'Cannot delete the last super_admin account';
    END IF;
  END IF;
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_last_super_admin_delete ON users;
CREATE TRIGGER trg_prevent_last_super_admin_delete
BEFORE DELETE ON users
FOR EACH ROW
EXECUTE FUNCTION fn_prevent_last_super_admin_delete();
`;

async function ensureSuperAdminSeeded(client: { query: Function }) {
  const email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const rawPassword = process.env.SUPER_ADMIN_PASSWORD;
  const fullName = (
    process.env.SUPER_ADMIN_NAME || "System Super Admin"
  ).trim();
  const username = (process.env.SUPER_ADMIN_USERNAME || "superadmin").trim();

  if (!email || !rawPassword) {
    return;
  }

  const existing = await client.query(
    `SELECT id, email FROM users WHERE role = 'super_admin' OR email = $1 LIMIT 1`,
    [email],
  );

  if (existing.rowCount && existing.rowCount > 0) {
    console.log(
      `SuperAdmin already exists (${existing.rows[0].email}) — skipping seed.`,
    );
    return;
  }

  const passwordHash = await bcrypt.hash(rawPassword, 10);
  await client.query(
    `
    INSERT INTO users (full_name, username, email, password, role, is_verified, is_active)
    VALUES ($1, $2, $3, $4, 'super_admin', TRUE, TRUE)
    `,
    [fullName, username, email, passwordHash],
  );

  console.log(`SuperAdmin created automatically: ${email}`);
}

export const initDatabase = async (pool: Pool) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(createTablesQuery);
    await ensureSuperAdminSeeded(client);
    await client.query("COMMIT");
    console.log("Database initialized successfully.");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Error initializing database:", error);
    throw error;
  } finally {
    client.release();
  }
};
