"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Edit3, Eye, Package, Search, Trash2 } from "lucide-react";

import { api } from "@/lib/api";
import {
  filterCatalogProducts,
  getAvailableTypeOptions,
  toCatalogProduct,
} from "@/lib/product-catalog";
import { formatCurrency } from "@/lib/utilities";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { EmptyState, ErrorState } from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/LoadingSkeleton";
import { Pagination } from "@/components/shared/Pagination";
import ProductEditModal from "@/components/products/ProductEditModal";
import ProductViewModal from "@/components/products/ProductViewModal";

export default function CategoryCatalogSection({
  group,
  title,
  subtitle,
  refreshTrigger = 0,
}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [subCategoryFilter, setSubCategoryFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [viewTarget, setViewTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const pageSize = 8;

  const loadCategoryProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api(`/products/category/${encodeURIComponent(group)}`);
      setProducts((res?.products || []).map(toCatalogProduct).filter(Boolean));
      setError("");
    } catch (err) {
      setError(err?.message || "Failed to load catalog items.");
    } finally {
      setLoading(false);
    }
  }, [group]);

  useEffect(() => {
    loadCategoryProducts();
  }, [loadCategoryProducts, refreshTrigger]);

  const subOptions = useMemo(
    () => getAvailableTypeOptions(products, group),
    [products, group],
  );

  const filtered = useMemo(() => {
    return filterCatalogProducts(products, {
      group,
      type: subCategoryFilter,
      gender: genderFilter,
      query,
    });
  }, [products, group, subCategoryFilter, genderFilter, query]);

  const categorySummary = useMemo(() => {
    const counts = new Map();
    products.forEach((p) => {
      const key = p.category || "Other";
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([name, count]) => ({
      name,
      count,
    }));
  }, [products]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safePage]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api(`/products/${deleteTarget.id}`, { method: "DELETE" });
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success("Product deleted.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err?.message || "Could not delete product.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="space-y-5 rounded-2xl border border-[#2A2F39] bg-[#15181E] p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h2 className="font-display text-2xl font-normal text-[#ECE8E0]">
            {title}
          </h2>
          <p className="mt-1 text-xs text-[#9B9EA8]">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[190px] flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B9EA8]" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search items..."
              className="h-9 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] pl-9 pr-3 text-xs text-[#ECE8E0] placeholder:text-[#9B9EA8] focus:border-[#CDB08A] focus:outline-none"
            />
          </div>

          <select
            value={subCategoryFilter}
            onChange={(e) => {
              setSubCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3 text-xs text-[#ECE8E0]"
          >
            {subOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            value={genderFilter}
            onChange={(e) => {
              setGenderFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3 text-xs text-[#ECE8E0]"
          >
            <option value="all">All Genders</option>
            <option value="men">Men</option>
            <option value="women">Women</option>
          </select>
        </div>
      </div>

      {/* Category Chips Summary */}
      {categorySummary.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setSubCategoryFilter("all");
              setPage(1);
            }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              subCategoryFilter === "all"
                ? "border-[#CDB08A] bg-[#CDB08A]/15 text-[#CDB08A]"
                : "border-[#2A2F39] bg-[#0D0F13]/60 text-[#9B9EA8] hover:text-[#ECE8E0]"
            }`}
          >
            All ({products.length})
          </button>
          {categorySummary.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => {
                setSubCategoryFilter(cat.name);
                setPage(1);
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                subCategoryFilter.toLowerCase() === cat.name.toLowerCase()
                  ? "border-[#CDB08A] bg-[#CDB08A]/15 text-[#CDB08A]"
                  : "border-[#2A2F39] bg-[#0D0F13]/60 text-[#9B9EA8] hover:text-[#ECE8E0]"
              }`}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>
      )}

      {/* List */}
      {loading ? (
        <TableSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadCategoryProducts} />
      ) : paginated.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No items found"
          description="Try another filter or add a new item using the form above."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#2A2F39] bg-[#0D0F13]/50">
          <div className="dashboard-scroll overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#2A2F39] bg-[#0D0F13] text-[11px] font-semibold uppercase tracking-wider text-[#9B9EA8]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Gender</th>
                  <th className="px-4 py-3">Starting Price</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A2F39]">
                {paginated.map((item) => {
                  const variants =
                    group === "grooming" ? item.volumes : item.sizes;
                  const minPrice = variants?.length
                    ? Math.min(...variants.map((v) => Number(v.price) || 0))
                    : 0;
                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-[#1D2129]/60"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-11 w-11 shrink-0 rounded-lg border border-[#2A2F39] bg-[#E6E2DA] object-contain p-1"
                            />
                          ) : (
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#1D2129] text-xs text-[#9B9EA8]">
                              —
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-medium text-[#ECE8E0]">
                              {item.name}
                            </p>
                            <p className="truncate text-xs text-[#9B9EA8]">
                              {item.brand}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 capitalize text-[#ECE8E0]">
                        {item.category}
                      </td>
                      <td className="px-4 py-3 capitalize text-[#9B9EA8]">
                        {item.gender}
                      </td>
                      <td className="px-4 py-3 font-medium tabular-nums text-[#5FB38A]">
                        {formatCurrency(minPrice)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewTarget(item)}
                            aria-label={`View ${item.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#1D2129] text-[#6E9BD8] hover:border-[#6E9BD8]/50"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditTarget(item)}
                            aria-label={`Edit ${item.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#1D2129] text-[#CDB08A] hover:border-[#CDB08A]/50"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            aria-label={`Delete ${item.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E0626B]/30 bg-[#E0626B]/10 text-[#E0626B] hover:bg-[#E0626B]/20"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>
      )}

      <ProductViewModal
        product={viewTarget}
        onClose={() => setViewTarget(null)}
        onEdit={(p) => setEditTarget(p)}
      />

      <ProductEditModal
        product={editTarget}
        onClose={() => setEditTarget(null)}
        onSaved={loadCategoryProducts}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        variant="danger"
        title={`Delete ${deleteTarget?.name || "product"}?`}
        description="This permanently removes the product from PostgreSQL and updates the storefront."
        confirmLabel="Delete Product"
        loading={deleting}
        onCancel={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
