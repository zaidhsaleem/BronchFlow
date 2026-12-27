import "@fontsource-variable/manrope";
import "./style.css";
export const metadata = {
  icons: { icon: "/optimized/Logo.webp" },
  title: "BronchFlow | Intelligent Asthma Monitoring. Anytime. Anywhere.",
  description:
    "Breathe better. Live better. Discover the BronchFlow chest-worn respiratory monitoring project.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
