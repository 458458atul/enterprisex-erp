import { Request, Response } from 'express';
import { pool } from '../../db';

export const createPO = async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { vendor_id, items } = req.body; // items = [{ product_name, quantity, unit_price }]
    await client.query('BEGIN');

    // Calculate total
    let totalAmount = 0;
    items.forEach((item: any) => {
      totalAmount += item.quantity * item.unit_price;
    });

    // Create PO
    const poResult = await client.query(
      'INSERT INTO purchase_orders (org_id, vendor_id, total_amount) VALUES ($1, $2, $3) RETURNING *',
      [1, vendor_id, totalAmount]
    );
    const po = poResult.rows[0];

    // Create PO Lines
    for (const item of items) {
      await client.query(
        'INSERT INTO purchase_order_lines (po_id, product_name, quantity, unit_price) VALUES ($1, $2, $3, $4)',
        [po.id, item.product_name, item.quantity, item.unit_price]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ status: 'success', data: po });
  } catch (error: any) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: error.message });
  } finally {
    client.release();
  }
};

export const getPOs = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT po.*, v.name as vendor_name 
      FROM purchase_orders po
      JOIN vendors v ON po.vendor_id = v.id
      ORDER BY po.created_at DESC
    `);
    res.status(200).json({ status: 'success', data: result.rows });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};