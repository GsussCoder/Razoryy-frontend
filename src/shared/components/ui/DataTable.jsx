import React, { useState, useMemo } from "react";
import { Search, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { useBranding } from "../../../contexts/BrandingContext";

const getNestedValue = (obj, path) =>
  path?.split(".").reduce((acc, key) => acc?.[key], obj);

export default function DataTable({
  id,
  data = [],
  columns = [],
  itemsPerPage = 10,
  emptyMessage = "No hay registros",
  searchable = false,
  searchPlaceholder = "Buscar...",
  searchFields = [],
  actions = null,
  minWidth = 640,

  serverSide = false,
  page = 1,
  totalPage = 1,
  totalElements = 0,
  pageSize = 8,
  hasNext = false,
  hasPrevious = false,
  onPageChange,
  onSearchChange,
  isLoading = false,
  rowClassName = null, // (row) => string: clases extra por fila (p. ej. para resaltar)
}) {
  const { branding } = useBranding();
  const primaryColor = branding?.primaryColor || "#4f46e5";

  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredData = useMemo(() => {
    if (serverSide) return data;
    if (!searchTerm.trim()) return data;

    const term = searchTerm.toLowerCase();
    return data.filter((row) => {
      const fieldsToSearch =
        searchFields.length > 0
          ? searchFields
          : columns.map((col) => col.accessor);

      return fieldsToSearch.some((field) => {
        const value = getNestedValue(row, field);
        if (value === null || value === undefined) return false;
        return String(value).toLowerCase().includes(term);
      });
    });
  }, [data, searchTerm, searchFields, columns, serverSide]);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (serverSide) {
      if (onSearchChange) onSearchChange(value);
      if (onPageChange) onPageChange(1);
    } else {
      setCurrentPage(1);
    }
  };

  const effectiveTotalPages = serverSide
    ? totalPage
    : Math.ceil(filteredData.length / itemsPerPage);
  const effectiveCurrentPage = serverSide ? page : currentPage;
  const effectivePageSize = serverSide ? pageSize : itemsPerPage;
  const effectiveTotalElements = serverSide
    ? totalElements
    : filteredData.length;

  const startIndex = (effectiveCurrentPage - 1) * effectivePageSize;
  const endIndex = startIndex + effectivePageSize;
  const currentData = serverSide
    ? data
    : filteredData.slice(startIndex, endIndex);

  const goToPage = (newPage) => {
    const targetPage = Math.max(1, Math.min(newPage, effectiveTotalPages));
    if (serverSide) {
      if (onPageChange) onPageChange(targetPage);
    } else {
      setCurrentPage(targetPage);
    }
  };

  const getPageNumbers = (maxVisible) => {
    const pages = [];

    if (effectiveTotalPages <= maxVisible) {
      for (let i = 1; i <= effectiveTotalPages; i++) pages.push(i);
    } else if (maxVisible <= 3) {
      if (effectiveCurrentPage > 1) pages.push(effectiveCurrentPage - 1);
      pages.push(effectiveCurrentPage);
      if (effectiveCurrentPage < effectiveTotalPages)
        pages.push(effectiveCurrentPage + 1);
    } else if (effectiveCurrentPage <= 3) {
      pages.push(1, 2, 3, 4, "...", effectiveTotalPages);
    } else if (effectiveCurrentPage >= effectiveTotalPages - 2) {
      pages.push(
        1,
        "...",
        effectiveTotalPages - 3,
        effectiveTotalPages - 2,
        effectiveTotalPages - 1,
        effectiveTotalPages,
      );
    } else {
      pages.push(
        1,
        "...",
        effectiveCurrentPage - 1,
        effectiveCurrentPage,
        effectiveCurrentPage + 1,
        "...",
        effectiveTotalPages,
      );
    }

    return pages;
  };

  if (columns.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-slate-900/90 p-8 text-center shadow-xl backdrop-blur-xl">
        <p className="text-sm text-slate-400">
          No se han definido columnas para la tabla
        </p>
      </div>
    );
  }

  return (
    <div id={id} className="w-full min-w-0 space-y-4">
      {(searchable || actions) && (
        <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
          {searchable && (
            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={handleSearchChange}
                placeholder={searchPlaceholder}
                style={{
                  "--primary": primaryColor,
                }}
                className="w-full rounded-xl border border-white/10 bg-slate-950/80 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 transition focus:outline-none focus:ring-2"
                onFocus={(e) => {
                  e.target.style.borderColor = primaryColor;
                  e.target.style.boxShadow = `0 0 0 2px color-mix(in srgb, ${primaryColor} 20%, transparent)`;
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "rgba(255, 255, 255, 0.1)";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>
          )}

          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
      )}

      <div className="relative w-full min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/90 shadow-xl backdrop-blur-xl">
        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs">
            <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-slate-900/95 px-4 py-2.5 shadow-xl">
              <Loader2
                className="h-4 w-4 animate-spin"
                style={{ color: primaryColor }}
              />
              <span className="text-sm font-medium text-slate-200">
                Cargando...
              </span>
            </div>
          </div>
        )}

        <div className="w-full max-w-full overflow-x-auto [-webkit-overflow-scrolling:touch]">
          <table
            className="w-full"
            style={minWidth ? { minWidth: `${minWidth}px` } : undefined}
          >
            <thead className="border-b border-white/10 bg-white/2">
              <tr>
                {columns.map((column, idx) => (
                  <th
                    key={idx}
                    className="whitespace-nowrap px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400"
                  >
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {currentData.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-5 py-12 text-center text-sm text-slate-400"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                currentData.map((row, rowIdx) => (
                  <tr
                    key={row.id ?? rowIdx}
                    className={`transition-colors hover:bg-white/3 ${rowClassName?.(row) || ""}`}
                  >
                    {columns.map((column, colIdx) => (
                      <td
                        key={colIdx}
                        className="whitespace-nowrap px-5 py-3.5 text-sm text-slate-200"
                      >
                        {column.render
                          ? column.render(row[column.accessor], row)
                          : row[column.accessor]}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Paginación */}
      {effectiveTotalPages > 1 && (
        <div className="flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-center text-xs text-slate-400 sm:text-left">
            Mostrando{" "}
            <span className="font-semibold tabular-nums text-white">
              {startIndex + 1}-{Math.min(endIndex, effectiveTotalElements)}
            </span>{" "}
            de{" "}
            <span className="font-semibold tabular-nums text-white">
              {effectiveTotalElements}
            </span>
            {!serverSide &&
              searchTerm &&
              filteredData.length !== data.length && (
                <span className="ml-1 text-indigo-400">
                  (filtrado de {data.length})
                </span>
              )}
          </div>

          <div className="flex items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => goToPage(effectiveCurrentPage - 1)}
              disabled={
                serverSide
                  ? !hasPrevious && effectiveCurrentPage === 1
                  : effectiveCurrentPage === 1
              }
              className="flex cursor-pointer items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:px-3"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Anterior</span>
            </button>

            <div className="flex items-center gap-1">
              {getPageNumbers(3).map((pageNum, idx) => {
                const isActive = pageNum === effectiveCurrentPage;
                return (
                  <button
                    key={`mobile-${idx}`}
                    type="button"
                    onClick={() =>
                      typeof pageNum === "number" && goToPage(pageNum)
                    }
                    disabled={pageNum === "..."}
                    style={
                      isActive ? { backgroundColor: primaryColor } : undefined
                    }
                    className={`rounded-xl px-3 py-1.5 text-xs font-medium tabular-nums transition sm:hidden ${
                      isActive
                        ? "text-white shadow-md"
                        : pageNum === "..."
                          ? "cursor-default text-slate-500"
                          : "cursor-pointer border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              {getPageNumbers(5).map((pageNum, idx) => {
                const isActive = pageNum === effectiveCurrentPage;
                return (
                  <button
                    key={`desktop-${idx}`}
                    type="button"
                    onClick={() =>
                      typeof pageNum === "number" && goToPage(pageNum)
                    }
                    disabled={pageNum === "..."}
                    style={
                      isActive ? { backgroundColor: primaryColor } : undefined
                    }
                    className={`hidden rounded-xl px-3 py-1.5 text-xs font-medium tabular-nums transition sm:inline-block ${
                      isActive
                        ? "text-white shadow-md"
                        : pageNum === "..."
                          ? "cursor-default text-slate-500"
                          : "cursor-pointer border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => goToPage(effectiveCurrentPage + 1)}
              disabled={
                serverSide
                  ? !hasNext && effectiveCurrentPage === effectiveTotalPages
                  : effectiveCurrentPage === effectiveTotalPages
              }
              className="flex cursor-pointer items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:px-3"
            >
              <span className="hidden sm:inline">Siguiente</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
