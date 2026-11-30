import { Button, Form, Input, InputNumber, Select, Spin } from "antd";
import api from "../api/axiosClient";
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

const layout = {
  labelCol: { span: 8 },
  wrapperCol: { span: 16 },
};

const SKU_REGEX = /^[A-Z]{3}\d{5}$/;

export default function ProductForm() {
  const [category, setCategory] = useState([]);
  const [categoryError, setCategoryError] = useState("");
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const navigate = useNavigate();
  const location = useLocation();
  const [saving, setSaving] = useState(false);

  const { id } = useParams();
  const isEdit = Boolean(id);
  const [form] = Form.useForm();

  async function loadCategory() {
    setCategoryLoading(true);
    setCategoryError("");
    setNotFoundError("");

    const stateProduct = location.state?.product;
    if (isEdit && stateProduct && String(stateProduct.id) === String(id)) {
      form.setFieldsValue({
        name: stateProduct.name,
        sku: stateProduct.sku,
        category: stateProduct.category,
        price: stateProduct.price,
        stock: stateProduct.stock,
        status: stateProduct.status,
      });
    }

    try {
      if (isEdit) {
        const [categoryResponse, productResponse] = await Promise.all([
          api.get("/categories"),
          api.get(`/products/${id}`),
        ]);
        setCategory(categoryResponse.data);
        const product = productResponse.data;

        form.setFieldsValue({
          name: product.name,
          sku: product.sku,
          category: product.category,
          price: product.price,
          stock: product.stock,
          status: product.status,
        });
      } else {
        const categoryResponse = await api.get("/categories");
        setCategory(categoryResponse.data);
      }
    } catch (err) {
      if (err.response?.status === 404) {
        setNotFoundError(
          err.response?.data?.message || "Không tìm thấy sản phẩm"
        );
      } else {
        setCategoryError(
          err.response?.data?.message || "Không thể tải dữ liệu"
        );
      }
    } finally {
      setCategoryLoading(false);
    }
  }

  useEffect(() => {
    loadCategory();
  }, [id]);

  function validateValues(values) {
    const errors = {};
    const trimmedName = (values.name || "").trim();
    if (!trimmedName || trimmedName.length < 3 || trimmedName.length > 100) {
      errors.name = "Tên sản phẩm phải từ 3 đến 100 ký tự";
    }

    const trimmedSku = (values.sku || "").trim();
    if (!trimmedSku) {
      errors.sku = "Vui lòng nhập SKU";
    } else if (!SKU_REGEX.test(trimmedSku)) {
      errors.sku = "SKU phải có dạng 3 chữ in hoa và 5 chữ số (VD: NOC00001)";
    }

    if (!values.category) {
      errors.category = "Vui lòng chọn danh mục";
    }

    const priceNum = Number(values.price);
    if (
      values.price === undefined ||
      values.price === null ||
      values.price === "" ||
      Number.isNaN(priceNum) ||
      priceNum <= 0
    ) {
      errors.price = "Giá phải lớn hơn 0";
    }

    const stockNum = Number(values.stock);
    if (
      values.stock === undefined ||
      values.stock === null ||
      values.stock === "" ||
      Number.isNaN(stockNum) ||
      !Number.isInteger(stockNum) ||
      stockNum < 0
    ) {
      errors.stock = "Tồn kho phải là số nguyên không âm";
    }

    return errors;
  }

  async function onFinish(values) {
    if (saving) return;

    const errors = validateValues(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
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
          state: { toast: "Đã cập nhật sản phẩm" },
        });
      } else {
        await api.post("/products", productData);
        navigate("/products", {
          state: { toast: "Đã thêm sản phẩm" },
        });
      }
    } catch (err) {
      const statusCode = err.response?.status;
      const errData = err.response?.data;

      if ((statusCode === 409 || statusCode === 400) && errData?.field) {
        setFieldErrors((prev) => ({
          ...prev,
          [errData.field]: errData.message,
        }));
      } else if (statusCode === 404) {
        setNotFoundError(errData?.message || "Không tìm thấy sản phẩm");
      } else {
        setCategoryError(errData?.message || "Không thể lưu sản phẩm");
      }
    } finally {
      setSaving(false);
    }
  }

  if (notFoundError) {
    return (
      <div style={{ maxWidth: 600, margin: "40px auto", textAlign: "center" }}>
        <div data-testid="error-message">
          <p>{notFoundError}</p>
        </div>
        <Button onClick={() => navigate("/products")}>Quay lại</Button>
      </div>
    );
  }

  return (
    <div>
      <header
        style={{ backgroundColor: "red", color: "white", padding: "10px" }}
      >
        HomeChef Admin
      </header>
      <main style={{ maxWidth: 600, margin: "0 auto", padding: "32px" }}>
        <h1>{isEdit ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h1>
        <Spin
          spinning={
            categoryLoading && !(isEdit && location.state?.product)
          }
        >
        <Form
          {...layout}
          form={form}
          name="nest-messages"
          data-testid="product-form"
          onFinish={onFinish}
          onValuesChange={(changed) => {
            const key = Object.keys(changed)[0];
            if (key && fieldErrors[key]) {
              setFieldErrors((prev) => ({ ...prev, [key]: "" }));
            }
          }}
        >
          <Form.Item
            label="Tên sản phẩm"
            name="name"
            validateStatus={fieldErrors.name ? "error" : ""}
            help={
              fieldErrors.name && (
                <span data-testid="field-error-name">{fieldErrors.name}</span>
              )
            }
          >
            <Input name="name" />
          </Form.Item>

          <Form.Item
            label="SKU"
            name="sku"
            validateStatus={fieldErrors.sku ? "error" : ""}
            help={
              fieldErrors.sku && (
                <span data-testid="field-error-sku">{fieldErrors.sku}</span>
              )
            }
          >
            <Input name="sku" />
          </Form.Item>

          <Form.Item
            label="Danh mục"
            name="category"
            validateStatus={fieldErrors.category ? "error" : ""}
            help={
              fieldErrors.category && (
                <span data-testid="field-error-category">
                  {fieldErrors.category}
                </span>
              )
            }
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
            <div data-testid="error-message" style={{ marginBottom: 16 }}>
              <p style={{ color: "red" }}>{categoryError}</p>
              <Button data-testid="retry-button" onClick={loadCategory}>
                Thử lại
              </Button>
            </div>
          )}

          <Form.Item
            label="Giá"
            name="price"
            validateStatus={fieldErrors.price ? "error" : ""}
            help={
              fieldErrors.price && (
                <span data-testid="field-error-price">{fieldErrors.price}</span>
              )
            }
          >
            <InputNumber name="price" style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item
            label="Tồn kho"
            name="stock"
            validateStatus={fieldErrors.stock ? "error" : ""}
            help={
              fieldErrors.stock && (
                <span data-testid="field-error-stock">{fieldErrors.stock}</span>
              )
            }
          >
            <InputNumber name="stock" style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item label="Trạng thái" name="status" initialValue="active">
            <Select
              options={[
                { label: "Đang bày bán", value: "active" },
                { label: "Tạm ngưng bán", value: "inactive" },
              ]}
            />
          </Form.Item>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <Button onClick={() => navigate("/products")}>Huỷ</Button>
            <Button
              type="primary"
              htmlType="submit"
              data-testid="submit-button"
              loading={saving}
              disabled={saving}
            >
              {isEdit ? "Cập nhật" : "Thêm"}
            </Button>
          </div>
        </Form>
        </Spin>
      </main>
    </div>
  );
}
