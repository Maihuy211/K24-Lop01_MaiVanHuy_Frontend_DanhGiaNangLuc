import { Button, Form, Input, InputNumber, Select } from "antd";
import api from "../api/axiosClient";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const layout = {
  labelCol: { span: 8 },
  wrapperCol: { span: 16 },
};
const validateMessages = {
  required: "${label} is required!",
  types: {
    email: "${label} is not a valid email!",
    number: "${label} is not a valid number!",
  },
  number: {
    range: "${label} must be between ${min} and ${max}",
  },
};
export default function ProductForm() {
  const [category, setCategory] = useState([]);
  const [categoryError, setCategoryError] = useState("");
  const [categoryLoading, setCategoryLoading] = useState(true);

  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const { id } = useParams();
  const isEdit = Boolean(id);
  const [form] = Form.useForm();

  async function loadCategory() {
    setCategoryLoading(true);
    setCategoryError("");

    try {
      const categoryResponse = await api.get("/categories");

      setCategory(categoryResponse.data);

      if (isEdit) {
        const productResponse = await api.get(`/products/${id}`);

        const product = productResponse.data;

        form.setFieldsValue({
          name: product.name,
          sku: product.sku,
          category: product.category,
          price: product.price,
          stock: product.stock,
          status: product.status,
        });
      }
    } catch (err) {
      setCategoryError(err.response?.data?.message || "Không thể tải dữ liệu");
    } finally {
      setCategoryLoading(false);
    }
  }

  useEffect(() => {
    loadCategory();
  }, [id]);

  async function onFinish(values) {
    setSaving(true);

    const productData = {
      name: values.name.trim(),
      sku: values.sku.trim(),
      category: values.category,
      price: Number(values.price),
      stock: Number(values.stock),
      status: values.status || "active",
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, productData);

        navigate("/products", {
          state: {
            toast: "Đã cập nhật sản phẩm",
          },
        });
      } else {
        await api.post("/products", productData);

        navigate("/products", {
          state: {
            toast: "Đã thêm sản phẩm",
          },
        });
      }
    } catch (err) {
      console.error("Error saving product:", err.response?.data);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h1>{isEdit ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h1>
      <Form
        {...layout}
        form={form}
        name="nest-messages"
        onFinish={onFinish}
        style={{ maxWidth: 600, margin: "0 auto", padding: "32px" }}
        validateMessages={validateMessages}
      >
        <Form.Item
          label="Tên sản phẩm"
          name="name"
          rules={[{ required: true }]}
        >
          <Input />
        </Form.Item>

        <Form.Item label="SKU" name="sku" rules={[{ required: true }]}>
          <Input />
        </Form.Item>

        <Form.Item
          label="Danh mục"
          name="category"
          rules={[{ required: true }]}
        >
          <Select
            loading={categoryLoading}
            disabled={categoryLoading}
            placeholder="Chọn danh mục"
            options={category.map((item) => ({
              label: item.name,
              value: item.id,
            }))}
          />
        </Form.Item>
        {categoryError && (
          <div data-testid="error-message">
            <p>{categoryError}</p>

            <Button data-testid="retry-button" onClick={loadCategory}>
              Thử lại
            </Button>
          </div>
        )}

        <Form.Item label="Giá" name="price" rules={[{ required: true }]}>
          <InputNumber style={{ width: "100%" }} />
        </Form.Item>

        <Form.Item label="Tồn kho" name="stock" rules={[{ required: true }]}>
          <InputNumber style={{ width: "100%" }} />
        </Form.Item>

        <Form.Item label="Trạng thái" name="status" initialValue="active">
          <Select
            options={[
              {
                label: "Đang bán",
                value: "active",
              },
              {
                label: "Ngừng bán",
                value: "inactive",
              },
            ]}
          />
        </Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          data-testid="submit-button"
          loading={saving}
          disabled={saving}
          style={{ display: "block", marginLeft: "auto" }}
        >
          {isEdit ? "Cập nhật" : "Thêm"}
        </Button>
      </Form>
    </div>
  );
}
