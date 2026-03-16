// Loan Funnel Reporting Ingestion Script (Node.js)
// Requirements: Azure SDK, csv-parser, msal, dotenv

const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { DefaultAzureCredential } = require('@azure/identity');
const { DataLakeServiceClient } = require('@azure/storage-file-datalake');
require('dotenv').config();

// Azure Data Lake config
const accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME;
const accountUrl = `https://${accountName}.dfs.core.windows.net`;
const fileSystemName = process.env.AZURE_FILE_SYSTEM_NAME;

// Ingestion log file (could be a table or JSON file in Data Lake)
const ingestionLogPath = 'ingestion_log.json';

async function getDataLakeClient() {
  const credential = new DefaultAzureCredential();
  return new DataLakeServiceClient(accountUrl, credential);
}

async function checkIngestionLog(fileName) {
  // Read log from Data Lake or local file
  if (!fs.existsSync(ingestionLogPath)) return false;
  const log = JSON.parse(fs.readFileSync(ingestionLogPath));
  return log[fileName];
}

async function updateIngestionLog(fileName, recordCount, status, notes = '') {
  let log = {};
  if (fs.existsSync(ingestionLogPath)) {
    log = JSON.parse(fs.readFileSync(ingestionLogPath));
  }
  log[fileName] = {
    ingestion_timestamp: new Date().toISOString(),
    record_count: recordCount,
    status,
    notes
  };
  fs.writeFileSync(ingestionLogPath, JSON.stringify(log, null, 2));
}

async function ingestCSV(filePath, tableName) {
  const fileName = path.basename(filePath);
  if (await checkIngestionLog(fileName)) {
    console.log(`File ${fileName} already ingested. Skipping.`);
    return;
  }
  let records = [];
  fs.createReadStream(filePath)
    .pipe(csv())
    .on('data', (row) => {
      row.ingestion_file = fileName;
      row.ingestion_timestamp = new Date().toISOString();
      records.push(row);
    })
    .on('end', async () => {
      // Insert records into Data Lake (simulate with local file for now)
      const outputPath = `${tableName}.json`;
      let tableData = [];
      if (fs.existsSync(outputPath)) {
        tableData = JSON.parse(fs.readFileSync(outputPath));
      }
      tableData = tableData.concat(records);
      fs.writeFileSync(outputPath, JSON.stringify(tableData, null, 2));
      await updateIngestionLog(fileName, records.length, 'success');
      console.log(`Ingested ${records.length} records from ${fileName} into ${tableName}`);
    });
}

// Main function
async function main(folderPath) {
  const files = fs.readdirSync(folderPath);
  for (const file of files) {
    if (file.endsWith('Decisioning_Outcomes_Tabular_Data.csv')) {
      await ingestCSV(path.join(folderPath, file), 'decisioning_outcomes');
    } else if (file.endsWith('Funded_Deals.csv')) {
      await ingestCSV(path.join(folderPath, file), 'funded_deals');
    }
    // Add more file types as needed
  }
  console.log('Ingestion complete.');
}

// Example usage: node ingest.js "./csv_folder"
if (require.main === module) {
  const folderPath = process.argv[2] || './csv_folder';
  main(folderPath);
}

module.exports = { main, ingestCSV, checkIngestionLog, updateIngestionLog };
