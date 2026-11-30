import React, { useEffect, useState } from "react";
import ProductTable from "../components/ProductTable";
import api from "../api/axiosClient";
import { Button, Input } from "antd";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import useDebounce from "../hooks/useDebounce";
import useProductSearch from "../hooks/useProductSearch";

const PAGE_LIMIT = 15;

export default function ProductPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "";
  const status = searchParams.get("status") ?? "";
  const rawPage = Number(searchParams.get("page") || 1);
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [searchInput, setSearchInput] = useState(q);
  const debouncedSearch = useDebounce(searchInput, 450);

  const [categories, setCategories] = useState([]);
  const [reloadTrigger, setReloadTrigger] = useState(0);
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  useEffect(() => {
    const normalized = debouncedSearch.trim();
    if (searchInput === debouncedSearch && normalized !== q) {
      updateParams({ q: normalized, page: 1 });
    }
  }, [debouncedSearch]);

  useEffect(() => {
    let active = true;
    api
      .get("/categories")
      .then((res) => {
        if (active) setCategories(res.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (location.state?.toast) {
      setToast(location.state.toast);
      navigate(location.pathname + location.search, {
        replace: true,
        state: {},
      });
    }
  }, [location.state]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  function updateParams(updates, replace = false) {
    const next = {
      q: updates.q !== undefined ? updates.q : q,
      category: updates.category !== undefined ? updates.category : category,
      status: updates.status !== undefined ? updates.status : status,
      page: updates.page !== undefined ? updates.page : page,
    };

    const paramsObj = {};
    if (next.q) paramsObj.q = next.q;
    if (next.category) paramsObj.category = next.category;
    if (next.status) paramsObj.status = next.status;
    if (next.page && next.page > 1) paramsObj.page = String(next.page);

    setSearchParams(paramsObj, { replace });
  }

  const {
    data: products,
    total,
    loading,
    error,
  } = useProductSearch(
    { q, category, status, page, limit: PAGE_LIMIT },
    reloadTrigger
  );

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  useEffect(() => {
    if (!loading && !error && total > 0 && page > totalPages) {
      updateParams({ page: totalPages }, true);
    }
  }, [loading, error, total, page, totalPages]);

  const categoriesMap = {};
  for (const cat of categories) {
    categoriesMap[cat.id] = cat.name;
  }

  const handleAddProduct = () => {
    navigate("/products/new");
  };

  async function handleConfirmDelete() {
    if (!productToDelete || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${productToDelete.id}`);
      setProductToDelete(null);
      setToast("Đã xoá sản phẩm");
      setReloadTrigger((prev) => prev + 1);
    } catch {
      setProductToDelete(null);
      setToast("Không thể xoá sản phẩm");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      {toast && (
        <div data-testid="toast" className="toast">
          {toast}
        </div>
      )}

      <header
        style={{ backgroundColor: "red", color: "white", padding: "10px" }}
      >
        HomeChef Admin
      </header>

      <main className="main-container">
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
            data-testid="add-button"
            style={{ margin: "10px 0", backgroundColor: "red", color: "white" }}
            onClick={handleAddProduct}
          >
            Thêm sản phẩm
          </Button>
        </div>

        <div className="filters-bar">
          <Input
            data-testid="search-input"
            className="search-input"
            placeholder="Tìm theo tên hoặc SKU..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />

          <select
            data-testid="category-filter"
            className="filter-select"
            value={category}
            onChange={(e) =>
              updateParams({ category: e.target.value, page: 1 })
            }
          >
            <option value="">Tất cả</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            data-testid="status-filter"
            className="filter-select"
            value={status}
            onChange={(e) => updateParams({ status: e.target.value, page: 1 })}
          >
            <option value="">Tất cả</option>
            <option value="active">Đang bày bán</option>
            <option value="inactive">Tạm ngưng bán</option>
          </select>
        </div>

        {loading && (
          <p data-testid="loading" className="state-box">
            Đang tải dữ liệu...
          </p>
        )}

        {!loading && error && (
          <div data-testid="error-message" className="state-box error-box">
            <p style={{ color: "red" }}>{error}</p>
            <Button
              data-testid="retry-button"
              onClick={() => setReloadTrigger((prev) => prev + 1)}
            >
              Thử lại
            </Button>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div data-testid="empty-state" className="state-box">
            Không có sản phẩm nào.
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <ProductTable
            products={products}
            onDelete={setProductToDelete}
            categoriesMap={categoriesMap}
          />
        )}

        {!loading && !error && total > 0 && (
          <div data-testid="pagination" className="pagination">
            <Button
              data-testid="page-prev"
              disabled={page <= 1}
              onClick={() => updateParams({ page: page - 1 })}
            >
              Trước
            </Button>
            <span data-testid="page-current" className="page-current">
              {`${page} / ${totalPages}`}
            </span>
            <Button
              data-testid="page-next"
              disabled={page >= totalPages}
              onClick={() => updateParams({ page: page + 1 })}
            >
              Sau
            </Button>
          </div>
        )}
      </main>

      {productToDelete && (
        <div className="dialog-backdrop">
          <div data-testid="confirm-dialog" className="confirm-dialog">
            <h2>Xác nhận xoá</h2>
            <p>
              Bạn có chắc chắn muốn xoá sản phẩm{" "}
              <strong>{productToDelete.name}</strong>?
            </p>
            <div className="dialog-actions">
              <Button
                data-testid="confirm-no"
                disabled={deleting}
                onClick={() => setProductToDelete(null)}
              >
                Huỷ
              </Button>
              <Button
                type="primary"
                danger
                data-testid="confirm-yes"
                loading={deleting}
                disabled={deleting}
                onClick={handleConfirmDelete}
              >
                Đồng ý
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
