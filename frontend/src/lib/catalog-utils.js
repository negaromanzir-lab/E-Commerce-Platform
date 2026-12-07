export function buildVariantLabel(size, color) {
  return `${size ?? ""}||${color ?? ""}`;
}

export function normalizeVariantLabel(label) {
  const raw = String(label ?? "");
  if (!raw.includes("||")) return raw;
  const [size, ...rest] = raw.split("||");
  return `${String(size ?? "").trim()}||${rest.join("||").trim()}`;
}

export function getColorName(color) {
  if (color == null) return "";
  if (typeof color === "string") return color.trim();
  return String(
    color.color ?? color.colour ?? color.name ?? color.label ?? color.value ?? "",
  ).trim();
}

function colorImageFromEntry(entry) {
  if (!entry) return "";
  if (typeof entry === "string") return "";
  return (
    entry.image ||
    entry.imagePreview ||
    entry.src ||
    entry.url ||
    entry.images?.[0]?.url ||
    ""
  );
}

export function getColorOptions(product, withFallback = false) {
  if (!product) return [];

  const list = Array.isArray(product.colors)
    ? product.colors
    : Array.isArray(product.availableColors)
      ? product.availableColors
      : [];

  if (list.length > 0) {
    return list
      .map((entry) => {
        if (typeof entry === "string") {
          return { color: entry.trim(), image: "" };
        }
        return {
          ...entry,
          color: getColorName(entry),
          image: colorImageFromEntry(entry),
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
  if (match) return colorImageFromEntry(match);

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
  if (!product) return "NagoMD";
  return (
    product.brand ||
    product.brandName ||
    product.brand_name ||
    "NagoMD"
  );
}

export function slugify(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
