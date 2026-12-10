// ★ FREE API — Frankfurter currency rates (https://frankfurter.dev). Free, no API key.

export type RatesResponse = {
  amount: number;
  base: string;
  date: string;
  rates: Record<string, number>; // e.g. { "EUR": 0.92, "GBP": 0.77 }
};

export async function fetchUsdRates(): Promise<RatesResponse> {
  const res = await fetch('https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,GBP');
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return (await res.json()) as RatesResponse;
}
