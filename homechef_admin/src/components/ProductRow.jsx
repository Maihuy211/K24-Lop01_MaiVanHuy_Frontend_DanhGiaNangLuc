import React from "react";
import { useNavigate } from "react-router-dom";
import { categoryNames } from "../data/sample";

export default function ProductRow({ product, onDelete, categoriesMap }) {
  const navigate = useNavigate();
  const isActive = product.status === "active";
  const categoryLabel =
    categoriesMap?.[product.category] ||
    categoryNames[product.category] ||
    product.category;

  return (
    <tr data-testid="product-row" className="product-row">
      <td data-label="Tên" className="cell-name">
        {product.name}
      </td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryLabel}</td>
      <td data-label="Giá">
        {`${Number(product.price).toLocaleString("vi-VN")} ₫`}
      </td>
      <td data-label="Tồn kho">
        {Number(product.stock) === 0 ? (
          <span className="out-of-stock">Cháy hàng</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={`status-badge ${
            isActive ? "status-active" : "status-inactive"
          }`}
        >
          {isActive ? "Đang bày bán" : "Tạm ngưng bán"}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="action-buttons">
          <button
            type="button"
            data-testid="edit-button"
            className="btn-edit"
            onClick={() => navigate(`/products/${product.id}/edit`)}
          >
            Sửa
          </button>
          <button
            type="button"
            data-testid="delete-button"
            className="btn-delete"
            onClick={() => onDelete && onDelete(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
