const express = require('express');
const cors = require('cors');
const Papa = require('papaparse');

const app = express();
app.use(cors());
app.use(express.json());

// ⚠️ นำลิงก์ CSV ที่ก๊อปปี้จากขั้นตอนที่ 1 มาวางในเครื่องหมายคำพูดด้านล่างนี้ครับ
const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRaXl1AgU9490AQJ4PpkS-HhEmBcmHVhAVItjwi6-EO6z73RrmQXTWE-Bs-Nsgr3C-DxYvYcF-Y0zO5/pub?gid=0&single=true&output=csv";

app.get('/api/products', async (req, res) => {
  try {
    // โหลดข้อมูลจาก Google Sheets
    const response = await fetch(SHEET_CSV_URL);
    const csvData = await response.text();

   // แปลงไฟล์ CSV ให้กลายเป็นข้อมูล JSON
    Papa.parse(csvData, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(), // ตัดช่องว่าง (Spacebar) ที่หัวตารางออกให้อัตโนมัติ
      complete: (result) => {
        // --- เพิ่ม 2 บรรทัดนี้เพื่อแอบดูข้อมูลใน Terminal ---
        console.log("หัวตารางที่อ่านได้:", Object.keys(result.data[0] || {}));
        console.log("ข้อมูลบรรทัดแรก:", result.data[0]);
        // ----------------------------------------

        // กรองเอาเฉพาะแถวที่มีข้อมูลรหัส SKU จริงๆ 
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

const PORT = 5001;
app.listen(PORT, () => {
  console.log(`Backend Server รันอยู่ที่ http://localhost:${PORT}`);
});