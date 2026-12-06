function normalizeSubCategory(value) {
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
    ties: "tieset",
    tiesandscarves: "tieset",
    tie: "tieset",
    handbag: "handbag",
  };

  return aliases[normalized] || normalized;
}

function normalizeVariants(value) {
  if (!Array.isArray(value)) return [];

  return value
    .map((variant) => {
      const images = Array.isArray(variant?.images)
        ? variant.images
            .map((image) => ({
              url: String(image?.url ?? "").trim(),
              publicId: String(image?.publicId ?? "").trim(),
            }))
            .filter((image) => image.url)
        : [];

      const sizes = Array.isArray(variant?.sizes)
        ? variant.sizes
            .map((size) => ({
              size: String(size?.size ?? "").trim(),
              price: Number(size?.price ?? 0),
            }))
            .filter((size) => size.size && Number.isFinite(size.price))
        : [];

      return {
        color: String(variant?.color ?? "").trim(),
        images,
        sizes,
      };
    })
    .filter((variant) => variant.color || variant.images.length || variant.sizes.length);
}

export function createId(prefix) {
  return `${prefix}-${Math.random().toString(36).substring(2, 9)}`;
}

export function toCatalogProduct(apiProduct) {
  if (!apiProduct) return null;

  return {
    id: apiProduct.id,
    name: apiProduct.name,
    brand: apiProduct.brand,
    group: apiProduct.category,
    category: apiProduct.subCategory || apiProduct.sub_category || apiProduct.category || "",
    gender: apiProduct.gender,
    image: apiProduct.variants?.[0]?.images?.[0]?.url || "",
    colors: (apiProduct.variants || []).map((variant) => ({
      color: getColorName(variant),
      image: variant?.images?.[0]?.url || "",
    })),
    sizes: (apiProduct.variants || []).flatMap((variant) =>
      (variant.sizes || []).map((size) => ({
        id: createId("s"),
        size: size.size,
        price: size.price,
      })),
    ),
    volumes: apiProduct.category === "grooming"
      ? (apiProduct.variants || []).flatMap((variant) =>
          variant.sizes?.map((size) => ({
            id: createId("v"),
            label: size.size,
            price: size.price,
          })),
        )
      : [],
  };
}

export function filterCatalogProducts(products, { group, type, gender, query }) {
  let results = products || [];

  if (query) {
    const q = String(query).trim().toLowerCase();
    results = results.filter(
      (p) =>
        String(p.name || "").toLowerCase().includes(q) ||
        String(p.brand || "").toLowerCase().includes(q),
    );
  }

  if (group) {
    results = results.filter((p) => String(p.group || "").toLowerCase() === String(group).toLowerCase());
  }

  if (type) {
    results = results.filter((p) => {
      const normalizedType = normalizeSubCategory(p.category || p.subCategory || "");
      const normalizedInput = normalizeSubCategory(type);
      return normalizedType === normalizedInput;
    });
  }

  if (gender) {
    results = results.filter((p) => String(p.gender || "").toLowerCase() === String(gender).toLowerCase());
  }

  return results;
}

export function getAvailableTypeOptions(products, group) {
  if (!products || !products.length) return [];

  const groups = new Map();
  products.forEach((p) => {
    const g = String(p.group || "").toLowerCase();
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(p);
  });

  const entries = groups.get(group.toLowerCase()) || [];

  const colorOptions = new Set();
  const sizeOptions = new Set();

  entries.forEach((p) => {
    const variants = p.variants || [];
    variants.forEach((v) => {
      if (v.color) colorOptions.add(v.color);
      (v.sizes || []).forEach((s) => sizeOptions.add(s.size));
    });
  });

  // Get the canonical categories for this group
  const canonicalCategories = new Set();
  entries.forEach((p) => {
    if (p.category) canonicalCategories.add(String(p.category).toLowerCase());
  });

  const availableGroups = [];
  colorOptions.forEach((c) => {
    availableGroups.push({ value: c, label: String(c).replace(/\w\u002e*/g, (m) => m[0].toUpperCase() + m.substring(1).toLowerCase()) });
  });
  sizeOptions.forEach((s) => {
    availableGroups.push({ value: s, label: String(s) });
  });

  return availableGroups;
}

export function getTypeOptionsForGroup(group) {
  if (!group) return [];

  const normalizedGroup = String(group).toLowerCase();

  const categoryLabels = {
    accessories: [
      { value: "belt", label: "Belt" },
      { value: "sock", label: "Socks" },
      { value: "cap", label: "Cap" },
      { value: "perfume", label: "Perfume" },
      { value: "handbag", label: "Handbags" },
      { value: "necklace", label: "Necklace" },
      { value: "goggles", label: "Goggles" },
      { value: "tieset", label: "Tie Set" },
    ],
    grooming: [
      { value: "face wash", label: "Face Wash" },
      { value: "trimmer", label: "Trimmer Pro" },
      { value: "hair wax", label: "Hair Wax" },
      { value: "cologne", label: "Premium Cologne" },
      { value: "hair serum", label: "Hair Serum" },
      { value: "body lotion", label: "Body Lotion" },
      { value: "vitamin c serum", label: "Vitamin C Serum" },
      { value: "night cream", label: "Night Cream" },
    ],
    clothing: [
      { value: "shirts", label: "Shirts" },
      { value: "pants", label: "Pants" },
      { value: "jeans", label: "Jeans" },
      { value: "jackets", label: "Jackets" },
      { value: "shoes", label: "Shoes" },
    ],
  };

  const cats = categoryLabels[normalizedGroup];
  if (cats) return cats;

  // Fallback: scan products
  return [];
}

export function getProductGroupLabel(group) {
  if (!group) return "Accessories";

  const labels = {
    clothing: "Clothing",
    grooming: "Grooming",
    accessories: "Accessories",
  };

  return labels[String(group).toLowerCase()] || String(group).replace(/\w\u002e*/g, (m) => m[0].toUpperCase() + m.substring(1).toLowerCase());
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
          image:
            entry.image ||
            entry.imagePreview ||
            entry.src ||
            entry.url ||
            entry.images?.[0]?.url ||
            "",
        };
      })
      .filter((entry) => entry.color || entry.image);
  }

  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return product.variants
      .map((variant) => ({
        color: getColorName(variant),
        image: variant?.images?.[0]?.url || "",
      }))
      .filter((entry) => entry.color || entry.image);
  }

  if (withFallback) {
    return [
      {
        color: "",
        image:
          product.image || product.imageUrl || product.src || product.img || "",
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

  const match = options.find(
    (entry) => normalize(entry.color) === wanted,
  );
  if (match) return match.image || "";

  if (Array.isArray(product.variants)) {
    const variant =
      product.variants.find(
        (entry) => normalize(getColorName(entry)) === wanted,
      ) || (target ? null : product.variants[0]);
    if (variant) return variant?.images?.[0]?.url || "";
  }

  return (
    product.image || product.imageUrl || product.src || product.img || ""
  );
}

export function getProductBrand(product) {
  if (!product) return "SWAP";
  return (
    product.brand ||
    product.brandName ||
    product.brand_name ||
    "SWAP"
  );
}
