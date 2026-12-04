import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../../db';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_dev_key';

export const registerUser = async (email: string, passwordPlain: string, role: string) => {
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(passwordPlain, salt);

  // Default org_id = 1 maan rahe hain filhal
  const result = await pool.query(
    'INSERT INTO users (org_id, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, email, role',
    [1, email, passwordHash, role]
  );
  return result.rows[0];
};

export const loginUser = async (email: string, passwordPlain: string) => {
  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  const user = result.rows[0];

  if (!user) throw new Error('User not found');

  const isMatch = await bcrypt.compare(passwordPlain, user.password_hash);
  if (!isMatch) throw new Error('Invalid credentials');

  const token = jwt.sign(
    { userId: user.id, role: user.role, orgId: user.org_id },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  return { token, user: { id: user.id, email: user.email, role: user.role } };
};