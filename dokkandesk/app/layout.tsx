import "./style.css";
export const metadata = {
  title: "DokkanDesk | دكان ديسك",
  description: "Retail operations by ENG ALSHAHAT",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
