import bcrypt from "bcryptjs";
import { Knex } from "knex";

export interface PublicUser {
  id: number;
  email: string;
  name: string;
}

interface UserRow {
  id: number;
  email: string;
  name: string;
  password_hash: string;
}

export class EmailTakenError extends Error {}

const toPublic = (r: UserRow): PublicUser => ({ id: r.id, email: r.email, name: r.name });

export function userService(db: Knex) {
  return {
    async register(email: string, name: string, password: string): Promise<PublicUser> {
      const normalized = email.trim().toLowerCase();
      const existing = await db<UserRow>("users").where({ email: normalized }).first();
      if (existing) throw new EmailTakenError("Email is already registered");
      const passwordHash = await bcrypt.hash(password, 10);
      const [row] = await db<UserRow>("users")
        .insert({ email: normalized, name: name.trim(), password_hash: passwordHash })
        .returning("*");
      return toPublic(row as UserRow);
    },

    /** Returns the user when the password matches, otherwise null (never says which part was wrong). */
    async verify(email: string, password: string): Promise<PublicUser | null> {
      const row = await db<UserRow>("users").where({ email: email.trim().toLowerCase() }).first();
      if (!row) return null;
      return (await bcrypt.compare(password, row.password_hash)) ? toPublic(row) : null;
    },

    async get(id: number): Promise<PublicUser | null> {
      const row = await db<UserRow>("users").where({ id }).first();
      return row ? toPublic(row) : null;
    },
  };
}
