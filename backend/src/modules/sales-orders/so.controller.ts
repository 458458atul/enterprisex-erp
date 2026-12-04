import { Request, Response } from 'express';
import { pool } from '../../db';

export const createCustomer = async (req: Request, res: Response) => {
  try {
    const { name, email } = req.body;
    const result = await pool.query(
      'INSERT INTO customers (org_id, name, email) VALUES ($1, $2, $3) RETURNING *',
      [1, name, email]
    );
    res.status(201).json({ status: 'success', data: result.rows[0] });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getCustomers = async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM customers ORDER BY created_at DESC');
    res.status(200).json({ status: 'success', data: result.rows });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createSO = async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { customer_id, items } = req.body; // items = [{ product_name, quantity, unit_price }]
    await client.query('BEGIN');

    let totalAmount = 0;
    
    // Check Inventory & Calculate Total
    for (const item of items) {
      const stockRes = await client.query('SELECT quantity FROM inventory_stock WHERE product_name = $1', [item.product_name]);
      if (stockRes.rows.length === 0 || stockRes.rows[0].quantity < item.quantity) {
        throw new Error(`Insufficient inventory for product: ${item.product_name}`);
      }
      totalAmount += item.quantity * item.unit_price;
    }

    // Create SO
    const soResult = await client.query(
      'INSERT INTO sales_orders (org_id, customer_id, total_amount) VALUES ($1, $2, $3) RETURNING *',
      [1, customer_id, totalAmount]
    );
    const so = soResult.rows[0];

    // Create SO Lines & Deduct Inventory
    for (const item of items) {
      await client.query(
        'INSERT INTO sales_order_lines (so_id, product_name, quantity, unit_price) VALUES ($1, $2, $3, $4)',
        [so.id, item.product_name, item.quantity, item.unit_price]
      );
      
      // Deduct from inventory
      await client.query(
        'UPDATE inventory_stock SET quantity = quantity - $1 WHERE product_name = $2',
        [item.quantity, item.product_name]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ status: 'success', data: so });
  } catch (error: any) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: error.message });
  } finally {
    client.release();
  }
};

export const getSOs = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT so.*, c.name as customer_name 
      FROM sales_orders so
      JOIN customers c ON so.customer_id = c.id
      ORDER BY so.created_at DESC
    `);
    res.status(200).json({ status: 'success', data: result.rows });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};