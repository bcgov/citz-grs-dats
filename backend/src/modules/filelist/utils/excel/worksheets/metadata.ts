import type { Worksheet } from "exceljs";
import type { FileMetadataZodType } from "../../../schemas";
import { formatDate } from "src/utils";

type Data = {
  worksheet: Worksheet;
  files: FileMetadataZodType[];
};

export const setupMetadata = ({ worksheet, files }: Data) => {
  // Determine which checksum algorithms are present in the data
  const algorithmSet = new Set<string>();
  for (const file of files) {
    for (const algo of Object.keys(file.checksum)) {
      algorithmSet.add(algo);
    }
  }
  const algorithms = Array.from(algorithmSet).sort();

  // Build dynamic columns
  const checksumColumns = algorithms.map((algo) => ({
    width: 50,
  }));
  const dynamicColumns = [
    { width: 50 },  // File Path
    { width: 30 },  // File Name
    { width: 20 },  // Size
    ...checksumColumns,
    { width: 20 },  // Created On
    { width: 20 },  // Last Modified
    { width: 20 },  // Last Accessed
    { width: 20 },  // Owner
  ];
  worksheet.columns = dynamicColumns;

  // Add column headers
  const headers = [
    "File Path",
    "File Name",
    "Size",
    ...algorithms.map((algo) => `Checksum (${algo.toUpperCase()})`),
    "Created On",
    "Last Modified",
    "Last Accessed",
    "Owner",
  ];
  const headerRow = worksheet.addRow(headers);

  // Style headers
  headerRow.eachCell((cell) => {
    cell.font = { name: "BC Sans", bold: true, color: { argb: "FF000000" } }; // Black text with 'BC Sans'
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFC1DDFC" }, // Background
    };
    cell.alignment = { horizontal: "left" }; // Align to the left
    cell.border = {
      top: { style: "thin" },
      left: { style: "thin" },
      bottom: { style: "thin" },
      right: { style: "thin" },
    };
  });

  // Enable sorting for the table headers
  worksheet.autoFilter = {
    from: "A1",
    to: `${String.fromCharCode(64 + headers.length)}1`,
  };

  // Populate rows with data
  files.forEach((row) => {
    const checksumValues = algorithms.map((algo) => row.checksum[algo] ?? "");
    const newRow = worksheet.addRow([
      row.filepath,
      row.filename,
      row.size,
      ...checksumValues,
      formatDate(row.birthtime),
      formatDate(row.lastModified),
      formatDate(row.lastAccessed),
      row?.owner ?? "",
    ]);

    // Apply font styling to all cells in the row
    newRow.eachCell((cell) => {
      cell.font = { name: "BC Sans" }; // Apply 'BC Sans' to data cells
    });
  });
};
