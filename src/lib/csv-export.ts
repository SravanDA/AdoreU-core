export function exportToCsv<T extends Record<string, any>>(
  data: T[],
  filename: string,
  columns?: { key: keyof T; label: string }[]
) {
  if (!data || data.length === 0) {
    return
  }

  // If columns aren't provided, use the keys of the first object
  const headerKeys = columns ? columns.map(c => c.key) : Object.keys(data[0]) as (keyof T)[]
  const headerLabels = columns ? columns.map(c => c.label) : headerKeys as string[]

  const escapeCell = (cell: any) => {
    if (cell === null || cell === undefined) {
      return '""'
    }
    const stringCell = String(cell)
    // If the string contains a comma, quote, or newline, escape it
    if (stringCell.includes(',') || stringCell.includes('"') || stringCell.includes('\n')) {
      return `"${stringCell.replace(/"/g, '""')}"`
    }
    return stringCell
  }

  const csvRows = []

  // Add header row
  csvRows.push(headerLabels.map(escapeCell).join(','))

  // Add data rows
  for (const row of data) {
    const rowValues = headerKeys.map(key => escapeCell(row[key]))
    csvRows.push(rowValues.join(','))
  }

  const csvString = csvRows.join('\n')
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' })
  
  const link = document.createElement('a')
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `${filename}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }
}
