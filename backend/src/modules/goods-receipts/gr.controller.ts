import { Request, Response } from 'express';
import { pool } from '../../db';

export const receiveGoods = async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { po_id } = req.body;
    await client.query('BEGIN');

    // 1. Check if PO exists and is not already fully received
    const poCheck = await client.query('SELECT * FROM purchase_orders WHERE id = $1', [po_id]);
    if (poCheck.rows.length === 0) throw new Error('PO not found');
    if (poCheck.rows[0].status === 'RECEIVED') throw new Error('PO already received');

    // 2. Create Goods Receipt
    const grResult = await client.query(
      'INSERT INTO goods_receipts (po_id) VALUES ($1) RETURNING *',
      [po_id]
    );

    // 3. Update PO Status to RECEIVED
    await client.query('UPDATE purchase_orders SET status = $1 WHERE id = $2', ['RECEIVED', po_id]);

    // 4. Get PO Lines and Update Inventory
    const lines = await client.query('SELECT * FROM purchase_order_lines WHERE po_id = $1', [po_id]);
    
    for (const line of lines.rows) {
      // Upsert into inventory (agar product pehle se hai toh qty badhao, warna naya banao)
      await client.query(`
        INSERT INTO inventory_stock (org_id, product_name, quantity) 
        VALUES (1, $1, $2)
        ON CONFLICT (product_name) 
        DO UPDATE SET quantity = inventory_stock.quantity + EXCLUDED.quantity
      `, [line.product_name, line.quantity]);
    }

    await client.query('COMMIT');
    res.status(201).json({ status: 'success', message: 'Goods received and inventory updated' });
  } catch (error: any) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: error.message });
  } finally {
    client.release();
  }
};

export const getInventory = async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM inventory_stock ORDER BY product_name ASC');
    res.status(200).json({ status: 'success', data: result.rows });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};