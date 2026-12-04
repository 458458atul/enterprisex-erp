import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { pool } from './db';
import authRoutes from './modules/auth/auth.routes'; // Naya import
import grRoutes from './modules/goods-receipts/gr.routes';

import soRoutes from './modules/sales-orders/so.routes';
import invoiceRoutes from './modules/invoices/invoice.routes';

import poRoutes from './modules/purchase-orders/po.routes';

import vendorRoutes from './modules/vendors/vendor.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Request ID Middleware (for tracing)
app.use((req, res, next) => {
  req.headers['x-request-id'] = req.headers['x-request-id'] || crypto.randomUUID();
  next();
});

// Health Check Endpoint
app.get('/api/v1/health', async (req: Request, res: Response) => {
  try {
    // Check Database connection
    await pool.query('SELECT 1');
    res.status(200).json({
      status: 'success',
      message: 'EnterpriseX API is running',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Database connection failed',
    });
  }
});

// Auth Routes
app.use('/api/v1/auth', authRoutes); // Naya route
app.use('/api/v1/vendors', vendorRoutes);
app.use('/api/v1/purchase-orders', poRoutes);
app.use('/api/v1/goods-receipts', grRoutes);

app.use('/api/v1/invoices', invoiceRoutes);

app.use('/api/v1/sales-orders', soRoutes);


// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});