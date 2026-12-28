import type {Metadata} from "next";
import "./globals.css";import "./extra-pages.css";import "./growreview-crm.css";import "./gmb.css";import "./suite.css";
export const metadata:Metadata={title:{default:"GrowReview × GMBSPYS — Local growth workspace",template:"%s | GMBSPYS"},description:"Manage clients, feedback, Google Business content and authorized business leads in one workspace."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
