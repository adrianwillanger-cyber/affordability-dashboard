import fs from 'node:fs/promises';
const ZIPS=['98115','98125','98155'];
const OUT=new URL('./acs_income.json', import.meta.url);
const KEY=process.env.CENSUS_API_KEY;
if(!KEY) throw new Error('CENSUS_API_KEY is required');
const base='https://api.census.gov/data/2024/acs/acs5';
async function getZip(zip){
  const p=new URLSearchParams({get:'NAME,B19013_001E,B19013_001M',for:`zip code tabulation area:${zip}`,key:KEY});
  const r=await fetch(`${base}?${p}`);
  if(!r.ok) throw new Error(`${zip}: Census HTTP ${r.status}`);
  const data=await r.json();
  if(!Array.isArray(data)||data.length!==2) throw new Error(`${zip}: unexpected Census response`);
  const [h,v]=data; const o=Object.fromEntries(h.map((k,i)=>[k,v[i]]));
  const returnedZip=o['zip code tabulation area'];
  const income=Number(o.B19013_001E), marginOfError=Number(o.B19013_001M);
  if(returnedZip!==zip) throw new Error(`${zip}: geography mismatch`);
  if(!Number.isFinite(income)||income<=0) throw new Error(`${zip}: invalid income`);
  if(!Number.isFinite(marginOfError)||marginOfError<0) throw new Error(`${zip}: invalid MOE`);
  return {zip,name:o.NAME,income,marginOfError,source:'U.S. Census Bureau'};
}
const rows=await Promise.all(ZIPS.map(getZip));
const output={schemaVersion:1,dataset:'2024 ACS 5-Year',table:'B19013',estimateVariable:'B19013_001E',marginOfErrorVariable:'B19013_001M',geographyType:'ZIP Code Tabulation Area',records:Object.fromEntries(rows.map(r=>[r.zip,r]))};
await fs.writeFile(OUT,JSON.stringify(output,null,2)+'\n','utf8');
console.log(`Updated ${OUT.pathname}`);
