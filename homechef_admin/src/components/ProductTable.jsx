import React from "react";
import { Button, Space, Table, Tag } from "antd";
import { categoryNames } from "../data/sample";
import { useNavigate } from "react-router-dom";

export default function ProductTable({ products, onDelete, categoriesMap }) {
  const navigate = useNavigate();

  const columns = [
    {
      title: "Tên",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "SKU",
      dataIndex: "sku",
      key: "sku",
    },
    {
      title: "Danh mục",
      dataIndex: "category",
      key: "category",
      render: (category) =>
        categoriesMap?.[category] || categoryNames[category] || category,
    },
    {
      title: "Giá",
      dataIndex: "price",
      key: "price",
      render: (price) => `${Number(price).toLocaleString("vi-VN")} ₫`,
    },
    {
      title: "Tồn kho",
      dataIndex: "stock",
      key: "stock",
      render: (stock) =>
        Number(stock) === 0 ? (
          <span style={{ color: "red", fontWeight: 500 }}>Cháy hàng</span>
        ) : (
          stock
        ),
    },
    {
      title: "Trạng thái",
      key: "status",
      dataIndex: "status",
      render: (status) => {
        const isActive = status === "active";
        return (
          <Tag
            data-testid="product-status"
            color={isActive ? "green" : "default"}
          >
            {isActive ? "Đang bày bán" : "Tạm ngưng bán"}
          </Tag>
        );
      },
    },
    {
      title: "Thao tác",
      key: "action",
      render: (_, record) => (
        <Space size="middle">
          <Button
            data-testid="edit-button"
            onClick={() =>
              navigate(`/products/${record.id}/edit`, {
                state: { product: record },
              })
            }
          >
            Sửa
          </Button>
          <Button
            danger
            data-testid="delete-button"
            onClick={() => onDelete && onDelete(record)}
          >
            Xoá
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Table
      data-testid="product-table"
      className="responsive-antd-table"
      rowKey="id"
      columns={columns}
      dataSource={products}
      pagination={false}
      onRow={() => ({ "data-testid": "product-row" })}
    />
  );
}
