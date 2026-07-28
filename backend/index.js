const express = require('express');
const cors = require('cors');
const Papa = require('papaparse');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// ⚠️ ใส่ลิงก์ Google Sheets CSV ของคุณตรงนี้
const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRaXl1AgU9490AQJ4PpkS-HhEmBcmHVhAVItjwi6-EO6z73RrmQXTWE-Bs-Nsgr3C-DxYvYcF-Y0zO5/pub?gid=0&single=true&output=csv";

app.get('/api/products', async (req, res) => {
  try {
    const response = await fetch(SHEET_CSV_URL);
    const csvData = await response.text();

    Papa.parse(csvData, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
      complete: (result) => {
        const validRows = result.data.filter(row => row.sku && row.sku.trim() !== "");
        const products = validRows.map((row, index) => ({
          id: index + 1,
          name: row.name || "-",
          sku: row.sku || "-",
          costCny: parseFloat(row.costCny) || 0,
          costThb: parseFloat(row.costThb) || 0,
          sellingPriceVat: parseFloat(row.sellingPriceVat) || 0
        }));
        res.json(products);
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "ดึงข้อมูลจาก Google Sheets ไม่สำเร็จ" });
  }
});

// เชื่อมต่อ Frontend เข้ากับ Backend
const frontendDistPath = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontendDistPath));

app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(frontendDistPath, 'index.html'));
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});