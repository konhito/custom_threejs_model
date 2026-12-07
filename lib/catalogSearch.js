export function normalizeCatalogSearch(value) {
  return (value || "").toLowerCase().normalize("NFD").replace(/[\p{M},\s-]/gu, "");
}
