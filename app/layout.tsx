import "@fontsource-variable/inter";
import "./style.css";
import "./pickers.css";
export const metadata = {
  title: "Release Desk | Studio",
  description: "Music and film release tracker",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
