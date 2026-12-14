export function validateAcsIncome(data) {
  const errors = [];
  const expected = ["98115", "98125", "98155"];
  if (!data || data.schemaVersion !== 1) errors.push("Unsupported schemaVersion");
  if (data?.table !== "B19013") errors.push("Unexpected ACS table");
  if (data?.estimateVariable !== "B19013_001E") errors.push("Unexpected estimate variable");
  if (data?.marginOfErrorVariable !== "B19013_001M") errors.push("Unexpected MOE variable");
  for (const zip of expected) {
    const r = data?.records?.[zip];
    if (r === null) continue; // deliberately unpublished until fetched and validated
    if (!r || r.zip !== zip) errors.push(`${zip}: bad geography`);
    if (!Number.isFinite(r?.income) || r.income <= 0) errors.push(`${zip}: invalid income`);
    if (!Number.isFinite(r?.marginOfError) || r.marginOfError < 0) errors.push(`${zip}: invalid marginOfError`);
    if (r?.source !== "U.S. Census Bureau") errors.push(`${zip}: invalid source`);
  }
  return { ok: errors.length === 0, errors };
}
