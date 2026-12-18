/** Replace {name} placeholders in an interface string, e.g. fill("{n} of {total}", { n: 1, total: 3 }). */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key]) : match));
}
