import "./style.css";
export const metadata = {
  title: "Lekhan · Document studio",
  description: "Prepare editable Word drafts.",
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
