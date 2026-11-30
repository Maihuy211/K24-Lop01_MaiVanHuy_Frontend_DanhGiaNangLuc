import React from "react";
import ProductTable from "../components/ProductTable";
// import sampleProducts from "../data/sample";
import api from "../api/axiosClient";
import { Button } from "antd";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function ProductPage() {
  const [products, setproducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadproducts() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/products", {
        params: {
          page: 1,
          limit: 10,
        },
      });

      setproducts(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Không thể tải danh sách dữ liệu",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadproducts();
  }, []);

  const navigate = useNavigate();
  const handleAddProduct = () => {
    navigate("/products/new");
  };

  return (
    <div>
      <header
        style={{ backgroundColor: "red", color: "white", padding: "10px" }}
      >
        HomeChef Admin
      </header>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          margin: "20px 0",
        }}
      >
        <h1>Sản phẩm</h1>
        <Button
          style={{ margin: "10px 0", backgroundColor: "red", color: "white" }}
          onClick={handleAddProduct}
        >
          Thêm sản phẩm
        </Button>
      </div>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {loading && <p>Đang tải dữ liệu...</p>}
      <ProductTable products={products} />
    </div>
  );
}
