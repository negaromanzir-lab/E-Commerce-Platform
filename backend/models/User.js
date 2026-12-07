import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";

import { query } from "../config/db.js";

export function toPublicUser(row) {
  if (!row) return null;

  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function createUser({ name, email, password, role = "user" }) {
  const id = randomUUID();
  const hashedPassword = await bcrypt.hash(password, 10);

  const { rows } = await query(
    `INSERT INTO users (id, name, email, password, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [id, name.trim(), email.trim().toLowerCase(), hashedPassword, role],
  );

  return rows[0];
}

export async function countAdmins() {
  const { rows } = await query(
    `SELECT COUNT(*)::int AS count FROM users WHERE role = 'admin'`,
  );
  return rows[0]?.count || 0;
}

export async function promoteUserToAdmin(email) {
  const { rows } = await query(
    `UPDATE users
        SET role = 'admin',
            updated_at = NOW()
      WHERE LOWER(email) = LOWER($1)
      RETURNING *`,
    [String(email || "").trim()],
  );
  return rows[0] || null;
}

export async function findUserByEmail(email, { withPassword = false } = {}) {
  const { rows } = await query(
    `SELECT * FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
    [String(email || "").trim()],
  );

  const user = rows[0] || null;
  if (!user) return null;
  if (!withPassword) delete user.password;
  return user;
}

export async function findUserById(id, { withPassword = false } = {}) {
  const { rows } = await query(`SELECT * FROM users WHERE id = $1 LIMIT 1`, [
    id,
  ]);

  const user = rows[0] || null;
  if (!user) return null;
  if (!withPassword) delete user.password;
  return user;
}

export async function comparePassword(user, candidate) {
  if (!user?.password) return false;
  return bcrypt.compare(candidate, user.password);
}

export async function setResetOtp(id, otp, expiresAt) {
  const { rows } = await query(
    `UPDATE users
        SET reset_otp = $2,
            reset_otp_expire = $3,
            updated_at = NOW()
      WHERE id = $1
      RETURNING *`,
    [id, otp, expiresAt],
  );

  return rows[0] || null;
}

export async function resetUserPassword(id, newPassword) {
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  const { rows } = await query(
    `UPDATE users
        SET password = $2,
            reset_otp = '',
            reset_otp_expire = NULL,
            updated_at = NOW()
      WHERE id = $1
      RETURNING *`,
    [id, hashedPassword],
  );

  return rows[0] || null;
}
