/**
 * Export Utility Service
 * Provides reusable export functions for Excel, Word, and PDF formats
 * Can be used across all features in the application
 */

export interface ExportColumn {
  key: string;
  label: string;
  format?: (value: any) => string;
}

export interface ExportData {
  title: string;
  columns: ExportColumn[];
  rows: any[];
  metadata?: {
    generatedAt?: string;
    totalRecords?: number;
    [key: string]: any;
  };
}

/**
 * Export data to Excel format (.xlsx)
 * Creates a proper Excel XML format that can be opened in Excel
 */
export const exportToExcel = (data: ExportData): void => {
  const { title, columns, rows, metadata } = data;
  
  // Create Excel XML format
  let xml = '<?xml version="1.0"?>';
  xml += '<?mso-application progid="Excel.Sheet"?>';
  xml += '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"';
  xml += ' xmlns:o="urn:schemas-microsoft-com:office:office"';
  xml += ' xmlns:x="urn:schemas-microsoft-com:office:excel"';
  xml += ' xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"';
  xml += ' xmlns:html="http://www.w3.org/TR/REC-html40">';
  xml += '<Worksheet ss:Name="' + escapeXml(title) + '">';
  xml += '<Table>';
  
  // Add metadata row if provided
  if (metadata) {
    xml += '<Row>';
    xml += '<Cell><Data ss:Type="String">' + escapeXml(title) + '</Data></Cell>';
    xml += '</Row>';
    if (metadata.generatedAt) {
      xml += '<Row>';
      xml += '<Cell><Data ss:Type="String">Generated: ' + escapeXml(metadata.generatedAt) + '</Data></Cell>';
      xml += '</Row>';
    }
    if (metadata.totalRecords !== undefined) {
      xml += '<Row>';
      xml += '<Cell><Data ss:Type="String">Total Records: ' + metadata.totalRecords + '</Data></Cell>';
      xml += '</Row>';
    }
    xml += '<Row></Row>'; // Empty row for spacing
  }
  
  // Add header row
  xml += '<Row>';
  columns.forEach(col => {
    xml += '<Cell><Data ss:Type="String">' + escapeXml(col.label) + '</Data></Cell>';
  });
  xml += '</Row>';
  
  // Add data rows
  rows.forEach(row => {
    xml += '<Row>';
    columns.forEach(col => {
      const value = row[col.key];
      const formattedValue = col.format ? col.format(value) : (value ?? '');
      const cellType = typeof value === 'number' ? 'Number' : 'String';
      xml += '<Cell><Data ss:Type="' + cellType + '">' + escapeXml(String(formattedValue)) + '</Data></Cell>';
    });
    xml += '</Row>';
  });
  
  xml += '</Table>';
  xml += '</Worksheet>';
  xml += '</Workbook>';
  
  // Create blob and download
  const blob = new Blob([xml], { type: 'application/vnd.ms-excel' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${title.replace(/[^a-z0-9]/gi, '_')}_${new Date().toISOString().split('T')[0]}.xls`;
  link.click();
  URL.revokeObjectURL(link.href);
};

/**
 * Export data to Word format (.docx)
 * Creates a Word-compatible XML format
 */
export const exportToWord = (data: ExportData): void => {
  const { title, columns, rows, metadata } = data;
  
  // Create Word XML format
  let xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  xml += '<?mso-application progid="Word.Document"?>';
  xml += '<w:wordDocument xmlns:w="http://schemas.microsoft.com/office/word/2003/wordml"';
  xml += ' xmlns:v="urn:schemas-microsoft-com:vml"';
  xml += ' xmlns:w10="urn:schemas-microsoft-com:office:word"';
  xml += ' xmlns:sl="http://schemas.microsoft.com/schemaLibrary/2003/core">';
  xml += '<w:body>';
  
  // Add title
  xml += '<w:p><w:r><w:rPr><w:b/></w:rPr><w:t>' + escapeXml(title) + '</w:t></w:r></w:p>';
  
  // Add metadata if provided
  if (metadata) {
    if (metadata.generatedAt) {
      xml += '<w:p><w:r><w:t>Generated: ' + escapeXml(metadata.generatedAt) + '</w:t></w:r></w:p>';
    }
    if (metadata.totalRecords !== undefined) {
      xml += '<w:p><w:r><w:t>Total Records: ' + metadata.totalRecords + '</w:t></w:r></w:p>';
    }
    xml += '<w:p><w:r><w:t></w:t></w:r></w:p>'; // Empty paragraph
  }
  
  // Create table
  xml += '<w:tbl>';
  xml += '<w:tblPr><w:tblW w:w="0" w:type="auto"/></w:tblPr>';
  
  // Add header row
  xml += '<w:tr>';
  columns.forEach(col => {
    xml += '<w:tc>';
    xml += '<w:tcPr><w:shd w:val="clear" w:color="auto" w:fill="004685"/></w:tcPr>';
    xml += '<w:p><w:r><w:rPr><w:b/><w:color w:val="FFFFFF"/></w:rPr>';
    xml += '<w:t>' + escapeXml(col.label) + '</w:t></w:r></w:p>';
    xml += '</w:tc>';
  });
  xml += '</w:tr>';
  
  // Add data rows
  rows.forEach(row => {
    xml += '<w:tr>';
    columns.forEach(col => {
      const value = row[col.key];
      const formattedValue = col.format ? col.format(value) : (value ?? '');
      xml += '<w:tc>';
      xml += '<w:p><w:r><w:t>' + escapeXml(String(formattedValue)) + '</w:t></w:r></w:p>';
      xml += '</w:tc>';
    });
    xml += '</w:tr>';
  });
  
  xml += '</w:tbl>';
  xml += '</w:body>';
  xml += '</w:wordDocument>';
  
  // Create blob and download
  const blob = new Blob([xml], { type: 'application/msword' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${title.replace(/[^a-z0-9]/gi, '_')}_${new Date().toISOString().split('T')[0]}.doc`;
  link.click();
  URL.revokeObjectURL(link.href);
};

/**
 * Export data to PDF format
 * Creates a formatted HTML document and converts it to PDF using print functionality
 */
export const exportToPDF = (data: ExportData): void => {
  const { title, columns, rows, metadata } = data;
  
  // Create HTML content
  let html = '<!DOCTYPE html><html><head>';
  html += '<meta charset="UTF-8">';
  html += '<title>' + escapeHtml(title) + '</title>';
  html += '<style>';
  html += 'body { font-family: Arial, sans-serif; padding: 20px; color: #000; }';
  html += 'h1 { color: #004685; margin-bottom: 10px; }';
  html += 'table { width: 100%; border-collapse: collapse; margin-top: 20px; }';
  html += 'th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }';
  html += 'th { background-color: #004685; color: white; font-weight: bold; }';
  html += 'tr:nth-child(even) { background-color: #f9f9f9; }';
  html += '.metadata { margin-bottom: 20px; color: #666; }';
  html += '@media print { body { padding: 10px; } }';
  html += '</style>';
  html += '</head><body>';
  
  // Add title
  html += '<h1>' + escapeHtml(title) + '</h1>';
  
  // Add metadata if provided
  if (metadata) {
    html += '<div class="metadata">';
    if (metadata.generatedAt) {
      html += '<p><strong>Generated:</strong> ' + escapeHtml(metadata.generatedAt) + '</p>';
    }
    if (metadata.totalRecords !== undefined) {
      html += '<p><strong>Total Records:</strong> ' + metadata.totalRecords + '</p>';
    }
    // Add any additional metadata
    Object.keys(metadata).forEach(key => {
      if (key !== 'generatedAt' && key !== 'totalRecords') {
        html += '<p><strong>' + escapeHtml(key) + ':</strong> ' + escapeHtml(String(metadata[key])) + '</p>';
      }
    });
    html += '</div>';
  }
  
  // Create table
  html += '<table>';
  html += '<thead><tr>';
  columns.forEach(col => {
    html += '<th>' + escapeHtml(col.label) + '</th>';
  });
  html += '</tr></thead>';
  html += '<tbody>';
  
  rows.forEach(row => {
    html += '<tr>';
    columns.forEach(col => {
      const value = row[col.key];
      const formattedValue = col.format ? col.format(value) : (value ?? '');
      html += '<td>' + escapeHtml(String(formattedValue)) + '</td>';
    });
    html += '</tr>';
  });
  
  html += '</tbody></table>';
  html += '</body></html>';
  
  // Open in new window and print
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
    
    // Wait for content to load, then trigger print
    setTimeout(() => {
      printWindow.print();
    }, 250);
  }
};

/**
 * Helper function to escape XML special characters
 */
const escapeXml = (text: string): string => {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
};

/**
 * Helper function to escape HTML special characters
 */
const escapeHtml = (text: string): string => {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
};

/**
 * Format currency values
 */
export const formatCurrency = (value: number): string => {
  return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

/**
 * Format date values
 */
export const formatDate = (value: string | Date): string => {
  if (!value) return 'N/A';
  const date = typeof value === 'string' ? new Date(value) : value;
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

/**
 * Format date and time values
 */
export const formatDateTime = (value: string | Date): string => {
  if (!value) return 'N/A';
  const date = typeof value === 'string' ? new Date(value) : value;
  return date.toLocaleString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

