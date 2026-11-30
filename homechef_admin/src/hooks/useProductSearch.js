import { useEffect, useState } from "react";
import axios from "axios";
import api from "../api/axiosClient.js";

export default function useProductSearch(params, reloadTrigger = 0) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const q = params.q ?? "";
  const category = params.category ?? "";
  const status = params.status ?? "";
  const page = params.page ?? 1;
  const limit = params.limit ?? 15;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const queryParams = { page, limit };
        if (q) queryParams.q = q;
        if (category) queryParams.category = category;
        if (status) queryParams.status = status;

        const res = await api.get("/products", {
          params: queryParams,
          signal: controller.signal,
        });

        if (!cancelled) {
          setData(res.data.data);
          setTotal(res.data.total);
        }
      } catch (err) {
        if (axios.isCancel(err) || err.name === "CanceledError") {
          return;
        }
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Không thể tải danh sách sản phẩm"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadTrigger]);

  return { data, total, loading, error };
}
