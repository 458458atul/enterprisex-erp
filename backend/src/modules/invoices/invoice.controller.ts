import { Request, Response } from 'express';
import { pool } from '../../db';

export const generateInvoice = async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { so_id } = req.body;
    await client.query('BEGIN');

    // 1. Check if SO exists and is CONFIRMED
    const soRes = await client.query('SELECT * FROM sales_orders WHERE id = $1', [so_id]);
    if (soRes.rows.length === 0) throw new Error('Sales Order not found');
    const so = soRes.rows[0];
    if (so.status !== 'CONFIRMED') throw new Error('SO is not in CONFIRMED status');

    // 2. Create Invoice
    const invResult = await client.query(
      'INSERT INTO invoices (org_id, so_id, amount) VALUES ($1, $2, $3) RETURNING *',
      [1, so_id, so.total_amount]
    );
    const invoice = invResult.rows[0];

    // 3. Update SO status to INVOICED
    await client.query('UPDATE sales_orders SET status = $1 WHERE id = $2', ['INVOICED', so_id]);

    // 4. Create Journal Entry (Dr Accounts Receivable, Cr Sales Revenue)
    const entryResult = await client.query(
      'INSERT INTO journal_entries (org_id, description) VALUES ($1, $2) RETURNING *',
      [1, `Invoice generated for SO #${so_id}`]
    );
    const entry = entryResult.rows[0];

    // Get Account IDs (Assuming IDs are 1 for AR and 2 for Revenue based on our insert)
    const arAccount = await client.query("SELECT id FROM accounts WHERE name = 'Accounts Receivable'");
    const revAccount = await client.query("SELECT id FROM accounts WHERE name = 'Sales Revenue'");

    // Debit AR
    await client.query(
      'INSERT INTO journal_lines (entry_id, account_id, debit) VALUES ($1, $2, $3)',
      [entry.id, arAccount.rows[0].id, so.total_amount]
    );
    // Credit Revenue
    await client.query(
      'INSERT INTO journal_lines (entry_id, account_id, credit) VALUES ($1, $2, $3)',
      [entry.id, revAccount.rows[0].id, so.total_amount]
    );

    await client.query('COMMIT');
    res.status(201).json({ status: 'success', data: invoice });
  } catch (error: any) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: error.message });
  } finally {
    client.release();
  }
};

export const getInvoices = async (req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT i.*, c.name as customer_name 
      FROM invoices i
      JOIN sales_orders so ON i.so_id = so.id
      JOIN customers c ON so.customer_id = c.id
      ORDER BY i.created_at DESC
    `);
    res.status(200).json({ status: 'success', data: result.rows });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const receivePayment = async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { invoice_id } = req.body;
    await client.query('BEGIN');

    const invRes = await client.query('SELECT * FROM invoices WHERE id = $1', [invoice_id]);
    const invoice = invRes.rows[0];
    if (!invoice) throw new Error('Invoice not found');
    if (invoice.status === 'PAID') throw new Error('Invoice already paid');

    // Update Invoice Status
    await client.query('UPDATE invoices SET status = $1 WHERE id = $2', ['PAID', invoice_id]);

    // Create Journal Entry (Dr Cash, Cr AR)
    const entryResult = await client.query(
      'INSERT INTO journal_entries (org_id, description) VALUES ($1, $2) RETURNING *',
      [1, `Payment received for Invoice #${invoice_id}`]
    );
    const entry = entryResult.rows[0];

    // Need Cash Account (Let's add it if not exists, or assume ID 3)
    await client.query("INSERT INTO accounts (org_id, name, type) SELECT 1, 'Cash', 'ASSET' WHERE NOT EXISTS (SELECT 1 FROM accounts WHERE name = 'Cash')");
    
    const cashAccount = await client.query("SELECT id FROM accounts WHERE name = 'Cash'");
    const arAccount = await client.query("SELECT id FROM accounts WHERE name = 'Accounts Receivable'");

    // Debit Cash
    await client.query(
      'INSERT INTO journal_lines (entry_id, account_id, debit) VALUES ($1, $2, $3)',
      [entry.id, cashAccount.rows[0].id, invoice.amount]
    );
    // Credit AR
    await client.query(
      'INSERT INTO journal_lines (entry_id, account_id, credit) VALUES ($1, $2, $3)',
      [entry.id, arAccount.rows[0].id, invoice.amount]
    );

    await client.query('COMMIT');
    res.status(200).json({ status: 'success', message: 'Payment received and journal updated' });
  } catch (error: any) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: error.message });
  } finally {
    client.release();
  }
};