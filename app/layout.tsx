import { Content } from "./content";
import "./style.css";
export const metadata = {
  title: "Shoaib Shaikh | Project Coordinator & Project Manager",
  description:
    "Toronto-based project manager with a background in software engineering, Agile delivery and AI automation.",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html data-palette="sand" lang="en" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{const p=localStorage.getItem('palette');if(p)document.documentElement.dataset.palette=p;if(localStorage.getItem('theme')==='dark')document.documentElement.dataset.theme='dark'}catch{}",
          }}
        />
        <Content>{children}</Content>
      </body>
    </html>
  );
}
