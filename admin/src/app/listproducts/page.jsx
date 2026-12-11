"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowUpDown,
  Edit3,
  Eye,
  ImageOff,
  LayoutGrid,
  List,
  Package,
  Plus,
  Search,
  Trash2,
} from "lucide-react";

import { api } from "@/lib/api";
import {
  filterCatalogProducts,
  getAvailableTypeOptions,
  getColorName,
  getProductGroupLabel,
  toCatalogProduct,
} from "@/lib/product-catalog";
import { formatCurrency } from "@/lib/utilities";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { EmptyState, ErrorState } from "@/components/shared/EmptyState";
import {
  GridCardSkeleton,
  TableSkeleton,
} from "@/components/shared/LoadingSkeleton";
import { Pagination } from "@/components/shared/Pagination";
import ProductEditModal from "@/components/products/ProductEditModal";
import ProductViewModal from "@/components/products/ProductViewModal";

function getStartingPrice(product) {
  const entries =
    product.group === "grooming" ? product.volumes || [] : product.sizes || [];
  if (!entries.length) return 0;
  return Math.min(...entries.map((e) => Number(e.price) || 0));
}

export default function ListProductsPage() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [primaryFilter, setPrimaryFilter] = useState("all");
  const [subCategoryFilter, setSubCategoryFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState("all");
  const [query, setQuery] = useState(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("q") || "";
  });
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("grid");
  const [page, setPage] = useState(1);

  const [viewTarget, setViewTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const pageSize = viewMode === "grid" ? 12 : 10;

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await api("/products");
      setProducts((result?.products || []).map(toCatalogProduct).filter(Boolean));
      setError("");
    } catch (err) {
      setError(err?.message || "Failed to load products.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const currentSubOptions = useMemo(
    () => getAvailableTypeOptions(products, primaryFilter),
    [primaryFilter, products],
  );

  const filtered = useMemo(() => {
    const base = filterCatalogProducts(products, {
      group: primaryFilter,
      type: subCategoryFilter,
      gender: genderFilter,
      query,
    });

    if (sortBy === "name-asc") {
      return [...base].sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || "")),
      );
    }
    if (sortBy === "price-asc") {
      return [...base].sort(
        (a, b) => getStartingPrice(a) - getStartingPrice(b),
      );
    }
    if (sortBy === "price-desc") {
      return [...base].sort(
        (a, b) => getStartingPrice(b) - getStartingPrice(a),
      );
    }
    return base;
  }, [products, primaryFilter, subCategoryFilter, genderFilter, query, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safePage, pageSize]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api(`/products/${deleteTarget.id}`, { method: "DELETE" });
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success("Product deleted successfully!");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err?.message || "Failed to delete product.");
    } finally {
      setDeleting(false);
    }
  };

  const resetFilters = () => {
    setPrimaryFilter("all");
    setSubCategoryFilter("all");
    setGenderFilter("all");
    setQuery("");
    setSortBy("newest");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-normal tracking-tight text-[#ECE8E0]">
            Product Inventory
          </h1>
          <p className="mt-1 text-sm text-[#9B9EA8]">
            Manage {products.length} products across clothing, accessories, and
            grooming.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/addcategories"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#CDB08A] px-4 py-2 text-sm font-semibold text-[#1A1510] transition-all hover:brightness-95"
          >
            <Plus className="h-4 w-4" />
            Add Clothing
          </Link>
          <Link
            href="/addaccessories"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#2A2F39] bg-[#15181E] px-3.5 py-2 text-sm font-medium text-[#ECE8E0] hover:border-[#CDB08A]/50"
          >
            + Accessory
          </Link>
          <Link
            href="/addgrooming"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#2A2F39] bg-[#15181E] px-3.5 py-2 text-sm font-medium text-[#ECE8E0] hover:border-[#CDB08A]/50"
          >
            + Grooming
          </Link>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="space-y-4 rounded-xl border border-[#2A2F39] bg-[#15181E] p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Category Tabs */}
          <div className="inline-flex flex-wrap gap-1.5 rounded-lg border border-[#2A2F39] bg-[#0D0F13] p-1">
            {[
              { key: "all", label: "All" },
              { key: "clothing", label: "Clothing" },
              { key: "accessories", label: "Accessories" },
              { key: "grooming", label: "Grooming" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setPrimaryFilter(tab.key);
                  setSubCategoryFilter("all");
                  setPage(1);
                }}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  primaryFilter === tab.key
                    ? "bg-[#CDB08A] text-[#1A1510]"
                    : "text-[#9B9EA8] hover:text-[#ECE8E0]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search & View Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[200px] flex-1 sm:flex-initial">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B9EA8]" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search name, brand, type..."
                aria-label="Search products"
                className="h-9 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] pl-9 pr-3 text-xs text-[#ECE8E0] placeholder:text-[#9B9EA8] focus:border-[#CDB08A] focus:outline-none"
              />
            </div>

            <select
              value={subCategoryFilter}
              onChange={(e) => {
                setSubCategoryFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by subcategory"
              className="h-9 rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3 text-xs text-[#ECE8E0]"
            >
              {currentSubOptions.map((opt) => (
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
              aria-label="Filter by gender"
              className="h-9 rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3 text-xs text-[#ECE8E0]"
            >
              <option value="all">All Genders</option>
              <option value="men">Men</option>
              <option value="women">Women</option>
            </select>

            <div className="relative flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#9B9EA8]" />
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                aria-label="Sort products"
                className="h-9 rounded-lg border border-[#2A2F39] bg-[#0D0F13] pl-8 pr-3 text-xs text-[#ECE8E0]"
              >
                <option value="newest">Newest</option>
                <option value="name-asc">Name A–Z</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="price-desc">Price: High → Low</option>
              </select>
            </div>

            <div className="inline-flex rounded-lg border border-[#2A2F39] bg-[#0D0F13] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                  viewMode === "grid"
                    ? "bg-[#1D2129] text-[#CDB08A]"
                    : "text-[#9B9EA8] hover:text-[#ECE8E0]"
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label="Table view"
                className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                  viewMode === "list"
                    ? "bg-[#1D2129] text-[#CDB08A]"
                    : "text-[#9B9EA8] hover:text-[#ECE8E0]"
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Product Listing */}
      {isLoading ? (
        viewMode === "grid" ? (
          <GridCardSkeleton count={8} />
        ) : (
          <TableSkeleton rows={6} />
        )
      ) : error ? (
        <ErrorState message={error} onRetry={loadProducts} />
      ) : paginated.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No matching products"
          description="Try clearing your search or category filters."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-10 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-4 py-2 text-sm font-medium text-[#ECE8E0] hover:border-[#CDB08A]"
            >
              Clear Filters
            </button>
          }
        />
      ) : viewMode === "grid" ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {paginated.map((product) => {
              const startingPrice = getStartingPrice(product);
              const variantCount =
                product.group === "grooming"
                  ? product.volumes?.length || 0
                  : product.sizes?.length || 0;
              return (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#2A2F39] bg-[#15181E] transition-all hover:border-[#CDB08A]/45"
                >
                  <div className="relative aspect-[4/3] overflow-hidden border-b border-[#2A2F39] bg-[#E6E2DA] p-3">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-1 text-xs text-[#9B9EA8]">
                        <ImageOff className="h-5 w-5" />
                        <span>No image</span>
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-full border border-[#2A2F39] bg-[#0D0F13]/85 px-2.5 py-1 text-[11px] font-medium text-[#ECE8E0] backdrop-blur-sm">
                      {getProductGroupLabel(product.group)}
                    </span>
                    <span className="absolute right-3 top-3 rounded-full border border-[#2A2F39] bg-[#0D0F13]/85 px-2.5 py-1 text-[11px] capitalize text-[#CDB08A] backdrop-blur-sm">
                      {product.gender}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-[#9B9EA8]">
                        {product.brand || "NagoMD"} • {product.category}
                      </p>
                      <h3 className="mt-1 line-clamp-1 text-base font-medium text-[#ECE8E0]">
                        {product.name}
                      </h3>
                      <div className="mt-2 flex items-center justify-between text-xs">
                        <span className="text-sm font-semibold tabular-nums text-[#5FB38A]">
                          From {formatCurrency(startingPrice)}
                        </span>
                        <span className="text-[#9B9EA8]">
                          {variantCount}{" "}
                          {product.group === "grooming" ? "volumes" : "sizes"}
                          {product.colors?.some((c) => getColorName(c))
                            ? ` • ${product.colors.length} colours`
                            : ""}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2 border-t border-[#2A2F39] pt-3">
                      <button
                        type="button"
                        onClick={() => setViewTarget(product)}
                        className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#2A2F39] bg-[#1D2129] text-xs font-medium text-[#ECE8E0] hover:border-[#6E9BD8]/50"
                      >
                        <Eye className="h-3.5 w-3.5 text-[#6E9BD8]" />
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditTarget(product)}
                        className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#2A2F39] bg-[#1D2129] text-xs font-medium text-[#ECE8E0] hover:border-[#CDB08A]/50"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-[#CDB08A]" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(product)}
                        aria-label={`Delete ${product.name}`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E0626B]/30 bg-[#E0626B]/10 text-[#E0626B] hover:bg-[#E0626B]/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="rounded-xl border border-[#2A2F39] bg-[#15181E]">
            <Pagination
              page={safePage}
              totalPages={totalPages}
              totalItems={filtered.length}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#2A2F39] bg-[#15181E]">
          <div className="dashboard-scroll overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#2A2F39] bg-[#0D0F13]/70 text-[11px] font-semibold uppercase tracking-wider text-[#9B9EA8]">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Group</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Gender</th>
                  <th className="px-4 py-3.5">Starting Price</th>
                  <th className="px-4 py-3.5">Variants</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A2F39]">
                {paginated.map((product) => (
                  <tr
                    key={product.id}
                    className="transition-colors hover:bg-[#1D2129]/60"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-11 w-11 shrink-0 rounded-lg border border-[#2A2F39] bg-[#E6E2DA] object-contain p-1"
                          />
                        ) : (
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#1D2129] text-xs text-[#9B9EA8]">
                            —
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[#ECE8E0]">
                            {product.name}
                          </p>
                          <p className="truncate text-xs text-[#9B9EA8]">
                            {product.brand || "NagoMD"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[#ECE8E0]">
                      {getProductGroupLabel(product.group)}
                    </td>
                    <td className="px-4 py-3.5 capitalize text-[#ECE8E0]">
                      {product.category}
                    </td>
                    <td className="px-4 py-3.5 capitalize text-[#9B9EA8]">
                      {product.gender}
                    </td>
                    <td className="px-4 py-3.5 font-semibold tabular-nums text-[#5FB38A]">
                      {formatCurrency(getStartingPrice(product))}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#9B9EA8]">
                      {product.group === "grooming"
                        ? `${product.volumes?.length || 0} volumes`
                        : `${product.sizes?.length || 0} sizes • ${product.colors?.length || 0} colours`}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewTarget(product)}
                          aria-label={`View ${product.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#1D2129] text-[#6E9BD8]"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditTarget(product)}
                          aria-label={`Edit ${product.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#1D2129] text-[#CDB08A]"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          aria-label={`Delete ${product.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E0626B]/30 bg-[#E0626B]/10 text-[#E0626B]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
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
        onSaved={loadProducts}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        variant="danger"
        title={`Delete ${deleteTarget?.name || "product"}?`}
        description="This permanently removes the product from PostgreSQL and updates the customer storefront."
        confirmLabel="Delete Product"
        loading={deleting}
        onCancel={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
