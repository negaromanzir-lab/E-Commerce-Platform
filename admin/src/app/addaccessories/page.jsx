"use client";

import { useState } from "react";

import { ACCESSORIES_CATS } from "@/dummyData";
import CatalogItemForm from "@/components/products/CatalogItemForm";
import CategoryCatalogSection from "@/components/products/CategoryCatalogSection";

const accessoryTypes = {
  men: ACCESSORIES_CATS,
  women: ACCESSORIES_CATS,
};

export default function AddAccessoriesPage() {
  const [refreshTick, setRefreshTick] = useState(0);

  return (
    <div className="space-y-8">
      <CatalogItemForm
        categoryGroup="accessories"
        title="Add Accessory"
        subtitle="Add belts, bags, eyewear, fragrances, and everyday accessories to the catalog."
        typeLabel="Accessory Type"
        typesByGender={accessoryTypes}
        submitLabel="Add Accessory"
        onCreated={() => setRefreshTick((n) => n + 1)}
      />

      <CategoryCatalogSection
        group="accessories"
        title="Accessories Catalog"
        subtitle="Search, filter, edit, or delete existing accessories synced with the storefront."
        refreshTrigger={refreshTick}
      />
    </div>
  );
}
