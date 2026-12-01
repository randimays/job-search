import fs from 'fs';
import http from 'http';
import express from 'express';
import { parseCsv } from './src/utils/parse-csv.ts';
import { batchCompaniesByProvider } from './src/utils/api-prep.ts';

const spreadsheetRaw = fs.readFileSync('./jobBoards-test.csv', 'utf-8');
const formatted = parseCsv(spreadsheetRaw);
const batches = batchCompaniesByProvider(formatted);

const app = express();

console.log('batches: ', batches);

app.get('/', async (request, response) => {
  const results = await Promise.all(
    formatted.map((companyRow) => {
      return fetchCompanyJobs(companyRow);
    })
  );

  response.json(results);
});

app.listen(8000, () => {
  console.log('Im listening');
});