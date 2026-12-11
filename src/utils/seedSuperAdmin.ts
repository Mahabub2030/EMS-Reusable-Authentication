import bcrypt from "bcryptjs";
import config from "../config/config";
import pool from "../config";

export async function seedSuperAdmin(): Promise<void> {
  if (!config.super_admin_email || !config.super_admin_password) {
    console.warn(
      "SuperAdmin seed skipped: SUPER_ADMIN_EMAIL or SUPER_ADMIN_PASSWORD not set",
    );
    return;
  }

  const normalizedEmail = config.super_admin_email.trim().toLowerCase();
  const fullName = (config.super_admin_name || "Super Admin").trim();

  // Check if a super_admin already exists (by role or email)
  const existing = await pool.query(
    `
    SELECT id, email, role
    FROM users
    WHERE role = 'super_admin' OR email = $1
    LIMIT 1
    `,
    [normalizedEmail],
  );

  if (existing.rowCount && existing.rowCount > 0) {
    console.log(
      `SuperAdmin already exists (${existing.rows[0].email}) — skipping seed`,
    );
    return;
  }

  const passwordHash = await bcrypt.hash(env.SUPER_ADMIN_PASSWORD, 10);

  const inserted = await pool.query(
    `
    INSERT INTO users (full_name, email, password_hash, role, is_verified, is_active)
    VALUES ($1, $2, $3, 'super_admin', TRUE, TRUE)
    RETURNING id, email, role
    `,
    [fullName, normalizedEmail, passwordHash],
  );

  console.log(
    `SuperAdmin seeded automatically: ${inserted.rows[0].email} (id=${inserted.rows[0].id})`,
  );
}
