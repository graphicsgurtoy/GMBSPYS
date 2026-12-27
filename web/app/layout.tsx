import type {Metadata} from "next";
import "./globals.css";import "./extra-pages.css";import "./growreview-crm.css";import "./gmb.css";
export const metadata:Metadata={title:{default:"GMBSPYS — Business intelligence workspace",template:"%s | GMBSPYS"},description:"Discover authorized business records, organize leads and export your CRM data."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
