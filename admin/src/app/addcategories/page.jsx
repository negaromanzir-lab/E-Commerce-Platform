"use client";

import { useState } from "react";

import { addProductCategories } from "@/dummyData";
import CatalogItemForm from "@/components/products/CatalogItemForm";
import CategoryCatalogSection from "@/components/products/CategoryCatalogSection";

export default function AddCategoriesPage() {
  const [refreshTick, setRefreshTick] = useState(0);

  return (
    <div className="space-y-8">
      <CatalogItemForm
        categoryGroup="clothing"
        title="Add Clothing Product"
        subtitle="Create a new clothing item and assign its category, colour variants, and size pricing."
        typeLabel="Clothing Type"
        typesByGender={addProductCategories}
        lowercaseSubCategory
        submitLabel="Add Clothing"
        onCreated={() => setRefreshTick((n) => n + 1)}
      />

      <CategoryCatalogSection
        group="clothing"
        title="Clothing Catalog & Categories"
        subtitle="Browse, filter, edit, or delete existing clothing items stored in PostgreSQL."
        refreshTrigger={refreshTick}
      />
    </div>
  );
}
