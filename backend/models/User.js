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

export async function updateUserProfile(id, { name, email }) {
  const { rows } = await query(
    `UPDATE users
        SET name = COALESCE($2, name),
            email = COALESCE($3, email),
            updated_at = NOW()
      WHERE id = $1
      RETURNING *`,
    [
      id,
      name != null ? String(name).trim() : null,
      email != null ? String(email).trim().toLowerCase() : null,
    ],
  );

  return rows[0] || null;
}

export async function listUsersWithStats() {
  const { rows } = await query(
    `SELECT u.id,
            u.name,
            u.email,
            u.role,
            u.created_at,
            u.updated_at,
            COUNT(o.id)::int AS order_count,
            COALESCE(
              SUM(CASE WHEN o.order_status <> 'Cancelled' THEN o.total_amount ELSE 0 END),
              0
            )::numeric(12, 2) AS total_spent,
            MAX(o.created_at) AS last_order_at
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id
      GROUP BY u.id
      ORDER BY u.created_at DESC`,
  );

  return rows.map((row) => ({
    ...toPublicUser(row),
    orderCount: Number(row.order_count || 0),
    totalSpent: Number(row.total_spent || 0),
    lastOrderAt: row.last_order_at || null,
  }));
}

export async function updateUserRole(id, role) {
  const normalizedRole = role === "admin" ? "admin" : "user";
  const { rows } = await query(
    `UPDATE users
        SET role = $2,
            updated_at = NOW()
      WHERE id = $1
      RETURNING *`,
    [id, normalizedRole],
  );

  return rows[0] || null;
}

export async function deleteUserById(id) {
  const { rows } = await query(
    `DELETE FROM users
      WHERE id = $1
      RETURNING id, name, email, role`,
    [id],
  );

  return rows[0] || null;
}
