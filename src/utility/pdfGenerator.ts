import * as fs from "fs";
import * as path from "path";
import * as puppeteer from "puppeteer";
import * as Handlebars from "handlebars";

const compileTemplate = (templateName: string) => {
  const templatePath = path.join(__dirname, `../../views/${templateName}.hbs`);
  const templateHtml = fs.readFileSync(templatePath, "utf8");
  return Handlebars.compile(templateHtml);
};

// const validPdfFormats: puppeteer.PaperFormat[] = [
//   "letter", "legal", "tabloid", "ledger",
//   "a0", "a1", "a2", "a3", "a4", "a5"
// ];

export const generatePDF = async (
  templateName: string,
  title: string,
  columns: string[],
  rows: any[][],
  pdf_format: puppeteer.PaperFormat
) => {
  const compiledTemplate = compileTemplate(templateName);
  const htmlContent = compiledTemplate({ title, columns, rows });

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
  const page = await browser.newPage();
  await page.setContent(htmlContent, { waitUntil: "networkidle0" });

  const pdfBuffer = await page.pdf({
    format: pdf_format,
    printBackground: true,
  });

  await browser.close();

  return Buffer.from(pdfBuffer);
};
