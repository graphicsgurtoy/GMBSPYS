import type { Metadata } from "next";
import "./globals.css";
import "./extra-pages.css";
import "./growreview-crm.css";
export const metadata: Metadata = {
 title: { default: "GrowReview — Reviews to Revenue", template: "%s | GrowReview" },
 description: "Manage Google reviews, local visibility, posts and customer leads from one simple workspace.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
 return <html lang="en"><body>{children}</body></html>;
}
