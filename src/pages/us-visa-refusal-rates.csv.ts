import { countries } from '../lib/visa'
export function GET() {
  const years = [...new Set(countries.flatMap(c => Object.keys(c.rates)))].sort().reverse()
  const lines = countries.map(c => [`"${c.name}"`, ...years.map(y => (c.rates as Record<string, number>)[y] ?? '')].join(','))
  return new Response(['country,' + years.join(','), ...lines].join('\n') + '\n', { headers: { 'Content-Type': 'text/csv; charset=utf-8' } })
}
