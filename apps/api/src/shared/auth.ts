import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { env } from "../config/env";
import { RoleName } from "@prisma/client";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: RoleName;
  organizationId?: string | null;
}

export const hashPassword = (password: string) => bcrypt.hash(password, 10);
export const verifyPassword = (password: string, hash: string) => bcrypt.compare(password, hash);
export const signToken = (user: AuthUser) =>
  jwt.sign(user, env.jwtSecret, { expiresIn: env.jwtExpiresIn as any });
export const verifyToken = (token: string) => jwt.verify(token, env.jwtSecret) as AuthUser;
