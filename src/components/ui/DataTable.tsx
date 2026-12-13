import type { ReactNode, Key } from 'react'
import './DataTable.css'

export interface DataTableColumn<T> {
  key: string
  header: string
  render: (item: T) => ReactNode
}

interface DataTableProps<T> {
  rows: T[]
  columns: DataTableColumn<T>[]
  getRowKey: (item: T) => Key
  loading: boolean
  loadingMessage: string
  emptyMessage: string
  minWidth: number
}

function DataTable<T>({
  rows,
  columns,
  getRowKey,
  loading,
  loadingMessage,
  emptyMessage,
  minWidth,
}: DataTableProps<T>) {
  if (loading) {
    return <div className="data-table-message">{loadingMessage}</div>
  }

  return (
    <div className="data-table-container">
      <table className="data-table" style={{ minWidth }}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.header}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="data-table-empty">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((item) => (
              <tr key={getRowKey(item)}>
                {columns.map((column) => (
                  <td key={column.key}>{column.render(item)}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

export default DataTable
