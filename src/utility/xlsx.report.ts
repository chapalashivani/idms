import * as ExcelJS from "exceljs";

export const xlsxExport = async (data, headers, sheetName) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(sheetName);

  worksheet.addRow(headers).eachCell({ includeEmpty: true }, (cell) => {
    cell.font = { bold: true };
    cell.alignment = { horizontal: "left" };
  });

  data.forEach((record) => {
    const row = worksheet.addRow(record);
    row.eachCell((cell, colNumber) => {
      const cellValue = cell.text;

      if (typeof cellValue === "string" && cellValue.includes('<b>') && cellValue.includes('</b>')) {
        const parts = cellValue.split(/<b>(.*?)<\/b>/);
        let formattedText = [];

        parts.forEach((part, index) => {
          if (index % 2 === 0) {
            formattedText.push({ text: part });
          } else {
            formattedText.push({
              text: part,
              font: { bold: true },
            });
          }
        });

        cell.value = { richText: formattedText };
      } else {
        cell.value = cellValue;
      }
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
};
