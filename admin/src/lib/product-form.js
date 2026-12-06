import { createId } from "@/lib/product-catalog";

export function createCatalogProduct() {
  return {
    name: "",
    brand: "",
    gender: "",
    category: "",
    image: "",
    imagePreview: "",
    colors: [{ color: "" }],
    sizes: [{ size: "", price: "" }],
  };
}

export function createGroomingProduct() {
  const base = createCatalogProduct();
  // Grooming products store variants as volumes instead of sizes
  base.colors = [{ color: "" }];
  base.sizes = [];
  base.volumes = [{ volume: "", price: "" }];
  return base;
}

export function revokeObjectUrl(url) {
  if (typeof url === "string" && url.startsWith("blob:")) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  }
}
