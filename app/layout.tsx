/**
 * Next requires a root layout, but the real document shell lives in
 * `app/[locale]/layout.tsx` where the active locale is known and can be put on
 * `<html lang>` / `<html dir>`. This one only passes children through.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
