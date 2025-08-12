export function parseQuery(qs) {
  const {
    page = "1",
    limit = "10",
    sort = "createdAt:desc",
    category,
    minPrice,
    maxPrice,
    q,
    inStock, // "true" o "false"
  } = qs;

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);

  // filtro base
  const filter = {};

  if (category) filter.category = category;

  if (typeof inStock !== "undefined") {
    // inStock=true => stock > 0; inStock=false => stock == 0
    filter.stock = inStock === "true" ? { $gt: 0 } : 0;
  }

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  // búsqueda por texto (name/description)
  // si querés que sea "contiene" simple, podemos usar regex; text es más rápido si indexado
  let textSearch = null;
  if (q) {
    textSearch = { $text: { $search: q } };
  }

  // sort: "price:asc,createdAt:desc"
  const sortObj = {};
  if (sort) {
    const parts = sort.split(",");
    parts.forEach((p) => {
      const [field, dir = "asc"] = p.split(":");
      sortObj[field] = dir.toLowerCase() === "desc" ? -1 : 1;
    });
  }

  const skip = (pageNum - 1) * limitNum;

  return {
    filter,
    textSearch,
    sort: sortObj,
    page: pageNum,
    limit: limitNum,
    skip,
  };
}
