import type { SVGProps } from 'react';
type Name = 'x' | 'plus' | 'search' | 'pencil' | 'trash' | 'arrow' | 'utensils' | 'tags' | 'table' | 'users' | 'settings' | 'menu';
const paths: Record<Name, string[]> = {
  x: ['M18 6 6 18', 'm6 6 12 12'], plus: ['M12 5v14', 'M5 12h14'], search: ['m21 21-4.34-4.34', 'a7 7 0 1 0-9.9-9.9 7 7 0 0 0 9.9 9.9Z'],
  pencil: ['m16 4 4 4', 'M4 20l4-.8L19 8a2.12 2.12 0 0 0-3-3L5 16l-1 4Z'], trash: ['M3 6h18', 'M8 6V4h8v2', 'm19 6-1 14H6L5 6', 'M10 11v5', 'M14 11v5'],
  arrow: ['M7 17 17 7', 'M7 7h10v10'], utensils: ['M3 2v7a3 3 0 0 0 6 0V2', 'M6 2v20', 'M18 2v20', 'M18 2c-3 3-3 8 0 10'],
  tags: ['M20.59 13.41 11 3.83V3H4v7h.83l9.58 9.59a2 2 0 0 0 2.83 0l3.35-3.35a2 2 0 0 0 0-2.83Z', 'M7 7h.01'],
  table: ['M3 4h18v5H3z', 'M5 9v11', 'M19 9v11', 'M3 20h18'], users: ['M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2', 'M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M20 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  settings: ['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z', 'M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.7 2.94-.08-.02a1.7 1.7 0 0 0-1.76.34l-.06.06h-3.4l-.06-.06a1.7 1.7 0 0 0-1.76-.34l-.08.02-1.7-2.94.06-.06A1.7 1.7 0 0 0 9.6 15l-.08-.04v-3.4l.08-.04a1.7 1.7 0 0 0-.34-1.88L9.2 9.58l1.7-2.94.08.02a1.7 1.7 0 0 0 1.76-.34l.06-.06h3.4l.06.06a1.7 1.7 0 0 0 1.76.34l.08-.02 1.7 2.94-.06.06A1.7 1.7 0 0 0 19.4 11.5l.08.04v3.4l-.08.06Z'],
  menu: ['M4 6h16', 'M4 12h16', 'M4 18h16']
};
export function ManagementIcon({ name, size = 18, className, ...props }: { name: Name; size?: number; className?: string } & Omit<SVGProps<SVGSVGElement>, 'name'>) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" {...props}>{paths[name].map((d, i) => <path key={i} d={d}/>)}</svg>;
}
