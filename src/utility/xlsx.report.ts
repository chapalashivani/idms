import * as ExcelJS from "exceljs";

export const xlsxExport = async (data, headers, sheetName) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(sheetName);

  worksheet.addRow(headers).eachCell({ includeEmpty: true }, (cell: any) => {
    cell.font = { bold: true };
    cell.alignment = { horizontal: "left" };
  });

  data.forEach((record) => {
    worksheet.addRow(record);
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
};
