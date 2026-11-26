import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { cn } from '../../utils/cn'
import { EmptyState } from './EmptyState'
import { TableSkeleton } from './Skeleton'
import { Input } from './Input'

const defaultKey = (row, key) => row?.[key]

export function DataTable({
  columns,
  rows = [],
  loading = false,
  rowKey = (row) => row?._id ?? row?.id,
  searchable = true,
  searchKeys,
  searchPlaceholder = 'Search…',
  toolbar,
  empty,
  pageSize = 10,
  onRowClick,
  footerNote,
  className,
  rowClassName,
}) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: null, dir: 'asc' })
  const [page, setPage] = useState(1)

  const keys = useMemo(() => {
    if (searchKeys) return searchKeys
    return columns.filter((column) => column.searchable === true).map((column) => column.key)
  }, [columns, searchKeys])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((row) => {
      if (keys.length) {
        return keys.some((key) => String(defaultKey(row, key) ?? '').toLowerCase().includes(q))
      }
      return Object.values(row).some(
        (value) => typeof value === 'string' && value.toLowerCase().includes(q)
      )
    })
  }, [rows, query, keys])

  const sorted = useMemo(() => {
    if (!sort.key) return filtered
    const column = columns.find((item) => item.key === sort.key)
    const read = column?.sortValue || ((row) => defaultKey(row, sort.key))
    return [...filtered].sort((a, b) => {
      const av = read(a)
      const bv = read(b)
      if (av === undefined || av === null) return 1
      if (bv === undefined || bv === null) return -1
      if (typeof av === 'number' && typeof bv === 'number') {
        return sort.dir === 'asc' ? av - bv : bv - av
      }
      return sort.dir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av))
    })
  }, [filtered, sort, columns])

  const total = sorted.length
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const current = Math.min(page, pages)
  const start = (current - 1) * pageSize
  const visible = sorted.slice(start, start + pageSize)

  useEffect(() => {
    setPage(1)
  }, [query, rows.length])

  const toggleSort = (key) => {
    setSort((prev) =>
      prev.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }
    )
  }

  const showEmpty = !loading && visible.length === 0

  return (
    <div
      className={cn(
        'overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)]',
        className
      )}
    >
      {(searchable || toolbar) && (
        <div className="flex flex-col gap-3 border-b border-[var(--border-soft)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">{toolbar}</div>
          {searchable && (
            <div className="relative w-full sm:w-64">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="h-9 pl-8 pr-8 text-xs"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--text)]"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={6} cols={Math.min(columns.length, 6)} />
      ) : showEmpty ? (
        rows.length === 0 ? (
          empty || <EmptyState art="search" title="No records in this view" description="Adjust the filters, or add the first one." compact />
        ) : (
          <EmptyState
            art="search"
            title="No matches"
            description={`Nothing matched “${query}”. Try a different spelling or clear the search.`}
            action={
              <button type="button" onClick={() => setQuery('')} className="text-xs font-medium text-[var(--ring)] underline underline-offset-4">
                Clear search
              </button>
            }
            compact
          />
        )
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--border-soft)]">
                {columns.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    className={cn(
                      'whitespace-nowrap px-4 py-2.5 text-2xs font-medium uppercase tracking-[0.06em] text-[var(--muted)]',
                      column.align === 'right' && 'text-right',
                      column.align === 'center' && 'text-center',
                      column.sticky && 'sticky right-0 z-20 bg-[var(--surface)]',
                      column.headerClassName
                    )}
                    style={column.width ? { width: column.width } : undefined}
                  >
                    {column.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(column.key)}
                        className={cn(
                          'inline-flex items-center gap-1 uppercase tracking-[0.06em] transition-colors hover:text-[var(--text)]',
                          sort.key === column.key && 'text-[var(--text)]'
                        )}
                      >
                        {column.header}
                        {sort.key === column.key ? (
                          sort.dir === 'asc' ? (
                            <ArrowUp size={12} />
                          ) : (
                            <ArrowDown size={12} />
                          )
                        ) : (
                          <span className="w-3" />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((row, index) => (
                <tr
                  key={rowKey(row) || index}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    'group border-b border-[var(--border-soft)] last:border-0 transition-colors',
                    onRowClick && 'cursor-pointer hover:bg-[var(--surface-2)]',
                    rowClassName?.(row)
                  )}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cn(
                        'px-4 py-3 align-middle text-[13px] text-[var(--text-soft)]',
                        column.align === 'right' && 'text-right',
                        column.align === 'center' && 'text-center',
                        column.sticky &&
                          'sticky right-0 bg-[var(--surface)] group-hover:bg-[var(--surface-2)]',
                        column.cellClassName
                      )}
                    >
                      {column.render ? column.render(row) : defaultKey(row, column.key)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && total > 0 && (
        <div className="flex flex-col gap-2 border-t border-[var(--border-soft)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-2xs text-[var(--muted)]">
            {footerNote || `Showing ${start + 1}–${Math.min(start + pageSize, total)} of ${total}`}
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              disabled={current === 1}
              aria-label="Previous page"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border)] text-[var(--text-soft)] transition-colors hover:bg-[var(--surface-3)] disabled:opacity-35"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="px-2 text-2xs text-[var(--muted)] tabular">
              {current} / {pages}
            </span>
            <button
              type="button"
              onClick={() => setPage((value) => Math.min(pages, value + 1))}
              disabled={current === pages}
              aria-label="Next page"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border)] text-[var(--text-soft)] transition-colors hover:bg-[var(--surface-3)] disabled:opacity-35"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
