import "./globals.css";

export const metadata = {
  title: "Inkling — ask your documents anything",
  description:
    "Upload your PDFs and get answers with citations, sourced straight from the page.",
};

// Runs before paint to avoid a light/dark flash.
const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('inkling-theme');
    var theme = stored || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    if (theme === 'dark') document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
