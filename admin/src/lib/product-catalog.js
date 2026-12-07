import { API_BASE_URL } from "@/lib/api";

export function resolveCatalogImageUrl(url) {
  const value = String(url ?? "").trim();
  if (!value) return "";
  if (value.startsWith("data:") || value.startsWith("blob:")) return value;
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith("/uploads/")) return `${API_BASE_URL}${value}`;
  if (value.startsWith("/")) return `${API_BASE_URL}/catalog-assets${value}`;
  return value;
}

export function normalizeSubCategory(value) {
  const normalized = String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace(/s$/, "");

  const aliases = {
    belts: "belt",
    cottonsocks: "sock",
    caps: "cap",
    eaudeparfum: "perfume",
    chain: "necklace",
    chains: "necklace",
    chainnecklace: "necklace",
    necklaces: "necklace",
    sunglasses: "goggles",
    goggle: "goggles",
    ties: "tieset",
    tiesandscarves: "tieset",
    tie: "tieset",
    handbag: "handbag",
    trimmerpro: "trimmer",
    styling: "trimmer",
    premiumcologne: "cologne",
    haircare: "hairserum",
  };

  return aliases[normalized] || normalized;
}

export function createId(prefix) {
  return `${prefix}-${Math.random().toString(36).substring(2, 9)}`;
}

export function toCatalogProduct(apiProduct) {
  if (!apiProduct) return null;

  const variants = Array.isArray(apiProduct.variants) ? apiProduct.variants : [];
  const sizeMap = new Map();
  variants.forEach((variant) => {
    (variant.sizes || []).forEach((size) => {
      const label = String(size?.size ?? "").trim();
      if (label && !sizeMap.has(label)) {
        sizeMap.set(label, {
          id: createId("s"),
          size: label,
          price: Number(size?.price ?? 0),
        });
      }
    });
  });

  const uniqueSizes = Array.from(sizeMap.values());

  return {
    id: apiProduct.id || apiProduct._id,
    name: apiProduct.name,
    brand: apiProduct.brand,
    group: String(apiProduct.category || "").toLowerCase(),
    category:
      apiProduct.subCategory ||
      apiProduct.sub_category ||
      apiProduct.category ||
      "",
    gender: String(apiProduct.gender || "").toLowerCase(),
    image: resolveCatalogImageUrl(variants[0]?.images?.[0]?.url || ""),
    colors: variants.map((variant) => ({
      color: getColorName(variant),
      image: resolveCatalogImageUrl(variant?.images?.[0]?.url || ""),
      publicId: variant?.images?.[0]?.publicId || "",
    })),
    sizes: uniqueSizes,
    volumes:
      String(apiProduct.category || "").toLowerCase() === "grooming"
        ? uniqueSizes.map((s) => ({
            id: createId("v"),
            label: s.size,
            price: s.price,
          }))
        : [],
  };
}

export function filterCatalogProducts(products, { group, type, gender, query }) {
  let results = products || [];

  if (query && String(query).trim()) {
    const q = String(query).trim().toLowerCase();
    results = results.filter(
      (p) =>
        String(p.name || "").toLowerCase().includes(q) ||
        String(p.brand || "").toLowerCase().includes(q) ||
        String(p.category || "").toLowerCase().includes(q),
    );
  }

  if (group && String(group).toLowerCase() !== "all") {
    results = results.filter(
      (p) =>
        String(p.group || "").toLowerCase() === String(group).toLowerCase(),
    );
  }

  if (type && String(type).toLowerCase() !== "all") {
    results = results.filter((p) => {
      const normalizedType = normalizeSubCategory(
        p.category || p.subCategory || "",
      );
      const normalizedInput = normalizeSubCategory(type);
      return normalizedType === normalizedInput;
    });
  }

  if (gender && String(gender).toLowerCase() !== "all") {
    results = results.filter(
      (p) =>
        String(p.gender || "").toLowerCase() === String(gender).toLowerCase(),
    );
  }

  return results;
}

export function getAvailableTypeOptions(products, group) {
  const options = [{ value: "all", label: "All Types" }];
  if (!products || !products.length) return options;

  const targetGroup = String(group || "all").toLowerCase();
  const seen = new Map();

  products.forEach((p) => {
    const pGroup = String(p.group || "").toLowerCase();
    if (targetGroup !== "all" && pGroup !== targetGroup) return;

    const raw = String(p.category || p.subCategory || "").trim();
    if (!raw) return;
    const key = normalizeSubCategory(raw);
    if (!seen.has(key)) {
      const label = raw.replace(/\b\w/g, (ch) => ch.toUpperCase());
      seen.set(key, { value: raw, label });
    }
  });

  return [...options, ...Array.from(seen.values())];
}

export function getTypeOptionsForGroup(group) {
  if (!group) return [];

  const normalizedGroup = String(group).toLowerCase();

  const categoryLabels = {
    accessories: [
      { value: "Belt", label: "Belt" },
      { value: "Socks", label: "Socks" },
      { value: "Cap", label: "Cap" },
      { value: "Perfume", label: "Perfume" },
      { value: "Handbags", label: "Handbags" },
      { value: "Chain Necklace", label: "Chain Necklace" },
      { value: "Goggles", label: "Goggles" },
      { value: "Tie Set", label: "Tie Set" },
    ],
    grooming: [
      { value: "Face Wash", label: "Face Wash" },
      { value: "Trimmer Pro", label: "Trimmer Pro" },
      { value: "Hair Wax", label: "Hair Wax" },
      { value: "Premium Cologne", label: "Premium Cologne" },
      { value: "Hair Serum", label: "Hair Serum" },
      { value: "Body Lotion", label: "Body Lotion" },
      { value: "Vitamin C Serum", label: "Vitamin C Serum" },
      { value: "Night Cream", label: "Night Cream" },
    ],
    clothing: [
      { value: "shirts", label: "Shirts" },
      { value: "pants", label: "Pants" },
      { value: "jeans", label: "Jeans" },
      { value: "jackets", label: "Jackets" },
      { value: "shoes", label: "Shoes" },
      { value: "backpacks", label: "Backpacks" },
      { value: "shorts", label: "Shorts" },
      { value: "joggers", label: "Joggers" },
    ],
  };

  return categoryLabels[normalizedGroup] || [];
}

export function getProductGroupLabel(group) {
  if (!group) return "Accessories";

  const labels = {
    clothing: "Clothing",
    grooming: "Grooming",
    accessories: "Accessories",
  };

  return (
    labels[String(group).toLowerCase()] ||
    String(group).replace(/\w\u002e*/g, (m) =>
      m[0].toUpperCase() + m.substring(1).toLowerCase(),
    )
  );
}

export function getColorName(color) {
  if (color == null) return "";
  if (typeof color === "string") return color.trim();
  return String(
    color.color ?? color.colour ?? color.name ?? color.label ?? color.value ?? "",
  ).trim();
}

export function getColorOptions(product, withFallback = false) {
  if (!product) return [];

  const list = Array.isArray(product.colors) ? product.colors : [];
  if (list.length > 0) {
    return list
      .map((entry) => {
        if (typeof entry === "string") {
          return { color: entry.trim(), image: "" };
        }
        return {
          ...entry,
          color: getColorName(entry),
          image: resolveCatalogImageUrl(
            entry.image ||
              entry.imagePreview ||
              entry.src ||
              entry.url ||
              entry.images?.[0]?.url ||
              "",
          ),
        };
      })
      .filter((entry) => entry.color || entry.image);
  }

  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return product.variants
      .map((variant) => ({
        color: getColorName(variant),
        image: resolveCatalogImageUrl(variant?.images?.[0]?.url || ""),
      }))
      .filter((entry) => entry.color || entry.image);
  }

  if (withFallback) {
    return [
      {
        color: "",
        image: resolveCatalogImageUrl(
          product.image || product.imageUrl || product.src || product.img || "",
        ),
      },
    ];
  }

  return [];
}

export function getColorImage(product, colorName, caseInsensitive = false) {
  if (!product) return "";

  const target = getColorName(colorName);
  const normalize = (value) =>
    caseInsensitive ? String(value).trim().toLowerCase() : String(value).trim();

  const wanted = normalize(target);
  const options = getColorOptions(product);

  const match = options.find((entry) => normalize(entry.color) === wanted);
  if (match) return match.image || "";

  if (Array.isArray(product.variants)) {
    const variant =
      product.variants.find(
        (entry) => normalize(getColorName(entry)) === wanted,
      ) || (target ? null : product.variants[0]);
    if (variant) {
      return resolveCatalogImageUrl(variant?.images?.[0]?.url || "");
    }
  }

  return resolveCatalogImageUrl(
    product.image || product.imageUrl || product.src || product.img || "",
  );
}

export function getProductBrand(product) {
  if (!product) return "NagoMD";
  return (
    product.brand ||
    product.brandName ||
    product.brand_name ||
    "NagoMD"
  );
}
