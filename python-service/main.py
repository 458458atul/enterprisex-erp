from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import psycopg2
from psycopg2.extras import RealDictCursor
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="EnterpriseX Reporting API")

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database connection
def get_db_connection():
    return psycopg2.connect(
        host="localhost",
        port="5433",
        database="enterprisex",
        user="admin",
        password="adminpassword"
    )

@app.get("/")
def read_root():
    return {"status": "Python Reporting Service is running"}

@app.get("/api/reports/sales-summary")
def get_sales_summary():
    try:
        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute("""
            SELECT 
                COALESCE(SUM(amount), 0) as total_invoiced,
                COUNT(id) as total_invoices,
                COALESCE(SUM(CASE WHEN status = 'PAID' THEN amount ELSE 0 END), 0) as total_paid
            FROM invoices
        """)
        summary = cur.fetchone()
        cur.close()
        conn.close()
        return {"status": "success", "data": summary}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/reports/top-products")
def get_top_products():
    try:
        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute("""
            SELECT product_name, SUM(quantity) as total_quantity_sold, SUM(quantity * unit_price) as total_revenue
            FROM sales_order_lines
            GROUP BY product_name
            ORDER BY total_quantity_sold DESC
            LIMIT 5
        """)
        products = cur.fetchall()
        cur.close()
        conn.close()
        return {"status": "success", "data": products}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/reports/inventory-status")
def get_inventory_status():
    try:
        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        cur.execute("""
            SELECT product_name, quantity 
            FROM inventory_stock
            WHERE quantity > 0
            ORDER BY quantity DESC
        """)
        inventory = cur.fetchall()
        cur.close()
        conn.close()
        return {"status": "success", "data": inventory}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))