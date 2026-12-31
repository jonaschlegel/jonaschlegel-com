type Observation = { year: number; total: number };

export function annualSeries(
  records: Observation[],
  first: number,
  last: number,
  mode: 'annual' | 'cumulative',
  start?: number,
) {
  const byYear = new Map(records.map((record) => [record.year, record.total]));
  let sum = 0;
  return Array.from({ length: last - first + 1 }, (value, index) => {
    const year = first + index;
    if (start !== undefined && (year < start || !byYear.has(year))) {
      return { year, value: null };
    }
    const total = byYear.get(year) ?? 0;
    sum += total;
    return { year, value: mode === 'annual' ? total : sum };
  });
}
