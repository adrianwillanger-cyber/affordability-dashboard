import assert from 'node:assert/strict';
const sample=[['NAME','B19013_001E','B19013_001M','zip code tabulation area'],['ZCTA5 98115','123456','7890','98115']];
const [h,v]=sample; const o=Object.fromEntries(h.map((k,i)=>[k,v[i]]));
assert.equal(o['zip code tabulation area'],'98115');
assert.equal(Number(o.B19013_001E),123456);
assert.equal(Number(o.B19013_001M),7890);
console.log('PASS: Census response mapping and numeric parsing');
