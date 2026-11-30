import React from "react";
import { Button, Space, Table, Tag } from "antd";
import { categoryNames } from "../data/sample";
import { useNavigate } from "react-router-dom";
export default function ProductTable({ products, onDelete }) {
  const navigate = useNavigate();

  const columns = [
    {
      title: "Tên",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Sku",
      dataIndex: "sku",
      key: "sku",
    },
    {
      title: "Danh mục",
      dataIndex: "category",
      key: "category",
      render: (category) => categoryNames[category] || category,
    },
    {
      title: "Giá",
      dataIndex: "price",
      key: "price",
      render: (price) => `${Number(price).toLocaleString("vi-VN")} ₫`,
    },
    {
      title: "Số lượng",
      dataIndex: "stock",
      key: "stock",
      render: (stock) =>
        stock === 0 ? (
          <span style={{ color: "red", fontWeight: 500 }}>Hết hàng</span>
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
          <Tag color={isActive ? "green" : "default"}>
            {isActive ? "Đang bán" : "Ngừng bán"}
          </Tag>
        );
      },
    },
    {
      title: "Thao tác",
      key: "action",
      render: (_, record) => (
        <Space size="middle">
          <Button onClick={() => navigate(`/products/${record.id}/edit`)}>
            Sửa
          </Button>
          <Button danger onClick={() => onDelete(record)}>
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Table
      rowKey="id"
      columns={columns}
      dataSource={products}
      onRow={() => ({ "data-testid": "product-row" })}
    />
  );
}
