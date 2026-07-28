import { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // ดึงข้อมูลทั้งหมดจาก Backend เมื่อเปิดเว็บ
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // เปลี่ยนจากเดิมที่เป็น http://localhost:5001/api/products
const response = await axios.get('/api/products');
        setProducts(response.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // กรองข้อมูลสินค้าตามคำค้นหา (ค้นได้ทั้งชื่อสินค้า และ SKU)
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden p-6">
        
        {/* ส่วนหัวและช่องค้นหา */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <h1 className="text-2xl font-bold text-gray-800">ระบบค้นหาราคาสินค้า</h1>
          
          {/* ช่องค้นหา */}
          <div className="w-full md:w-96">
            <input
              type="text"
              placeholder="🔍 พิมพ์ชื่อสินค้า หรือ SKU เพื่อค้นหา..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
            />
          </div>
        </div>
        
        {/* ส่วนตารางแสดงผล */}
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-800 text-white text-sm uppercase tracking-wider">
                <th className="p-4">ID</th>
                <th className="p-4">ชื่อสินค้า</th>
                <th className="p-4">SKU</th>
                <th className="p-4 text-right">ทุน (หยวน)</th>
                <th className="p-4 text-right">ทุน (บาท)</th>
                <th className="p-4 text-right">ราคาขาย (+VAT)</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center p-8 text-gray-500">กำลังโหลดข้อมูล...</td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center p-8 text-gray-500">ไม่พบสินค้าที่คุณค้นหา</td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-blue-50 border-b last:border-0 transition-colors">
                    <td className="p-4">{product.id}</td>
                    <td className="p-4 font-semibold text-gray-900">{product.name}</td>
                    <td className="p-4 text-gray-500">{product.sku}</td>
                    <td className="p-4 text-right text-red-600">¥{product.costCny.toFixed(2)}</td>
                    <td className="p-4 text-right text-orange-600">฿{product.costThb.toFixed(2)}</td>
                    <td className="p-4 text-right font-bold text-green-600">฿{product.sellingPriceVat.toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}

export default App;