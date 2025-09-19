const Smartsheet = require("smartsheet");
const smartsheet = Smartsheet.createClient({
  accessToken: process.env.SMARTSHEET_ACCESS_TOKEN,
});
const SHEET_ID = Number(process.env.SMARTSHEET_BEHAVIORAL_SHEET_ID);
console.log("Available smartsheet methods:");
console.log("sheets:", Object.keys(smartsheet.sheets));
console.log("attachments:", smartsheet.attachments ? Object.keys(smartsheet.attachments) : "no attachments");


// async function getSheetColumns() {
//   const sheet = await smartsheet.sheets.getSheet({ id: SHEET_ID });
//   const columnMap = {};
//   sheet.columns.forEach((col) => {
//     columnMap[col.title] = col.id;
//   });
//   return columnMap;
// }

async function getSheetColumns() {
  try {
    if (!SHEET_ID || isNaN(SHEET_ID)) {
      throw new Error("❌ SHEET_ID is missing or invalid. Check your .env file.");
    }

    const sheet = await smartsheet.sheets.getSheet({ id: SHEET_ID });
    if (!sheet || !sheet.columns) {
      console.error("❌ Smartsheet getSheet failed:", sheet);
      throw new Error("Smartsheet did not return columns. Check sheet ID and token permissions.");
    }

    const columnMap = {};
    sheet.columns.forEach((col) => {
      columnMap[col.title] = col.id;
    });
    return columnMap;
  } catch (err) {
    console.error("❌ Error in getSheetColumns:", err.message);
   throw err;
  }
}


async function addRowWithData(payload) {
  const columnMap = await getSheetColumns();

  const cells = [
    { columnId: columnMap["EmployeeName"], value: payload.employeeName },
    { columnId: columnMap["Unit"], value: payload.unit },
    { columnId: columnMap["ManagerName"], value: payload.managerName },
    { columnId: columnMap["Department"], value: payload.department },
    { columnId: columnMap["TotalScore"], value: payload.totalScore },
    // Optional: Save full form JSON for reference
    // { columnId: columnMap["FormDataJSON"], value: JSON.stringify(payload) },
  ];

  const newRow = {
    toTop: true,
    cells,
  };

  const addedRows = await smartsheet.sheets.addRows({
    sheetId: SHEET_ID,
    body: [newRow],
  });
  return addedRows.result[0].id;
}

const fs = require("fs");
const path = require("path");
const stream = require("stream");

async function attachPdfToRow(rowId, pdfBuffer) {
  try {
    // Save buffer temporarily to disk (Smartsheet SDK reads from file stream)
    const tempFilePath = path.join(__dirname, `assessment_${Date.now()}.pdf`);
    fs.writeFileSync(tempFilePath, pdfBuffer);

    const response = await smartsheet.sheets.addRowFileAttachment({
      sheetId: SHEET_ID,
      rowId,
      file: fs.createReadStream(tempFilePath),
      filename: "BehavioralAssessmentForm.pdf",
      contentType: "application/pdf",
    });

    console.log("✅ PDF attached successfully:", response);

    // Clean up temporary file
    fs.unlinkSync(tempFilePath);

    return response;
  } catch (err) {
    console.error("❌ Error attaching PDF:", err);
    throw err;
  }
}

async function uploadPdfAndSaveRow(payload, pdfBuffer) {
  const rowId = await addRowWithData(payload);
  await attachPdfToRow(rowId, pdfBuffer);
}

module.exports = {
  getSheetColumns,
  addRowWithData,
  attachPdfToRow,
  uploadPdfAndSaveRow,
};
