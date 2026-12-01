import { describe, expect, it } from 'vitest';
import { parseCsv } from '../../utils/parse-csv';

describe('parseCsv', () => {
  it('correctly parses CSV data', () => {
    expect(parseCsv('Ashby,aidkit,AidKit\nAshby,propel,Propel\nAshby,sovra,SOVRA')).toEqual([
      {provider: 'Ashby', boardToken: 'aidkit',  companyName: 'AidKit'},
      {provider: 'Ashby', boardToken: 'propel', companyName: 'Propel'},
      {provider: 'Ashby', boardToken: 'sovra', companyName: 'SOVRA'}
    ])
  });
});