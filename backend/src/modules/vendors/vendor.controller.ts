import { Request, Response } from 'express';
import { pool } from '../../db';

export const createVendor = async (req: Request, res: Response) => {
  try {
    const { name, email, phone } = req.body;
    const result = await pool.query(
      'INSERT INTO vendors (org_id, name, email, phone) VALUES ($1, $2, $3, $4) RETURNING *',
      [1, name, email, phone]
    );
    res.status(201).json({ status: 'success', data: result.rows[0] });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getVendors = async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM vendors ORDER BY created_at DESC');
    res.status(200).json({ status: 'success', data: result.rows });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};