import "./globals.css";
import type { Metadata } from "next";
<<<<<<< Updated upstream
const title="M S Enterprises | Window Blinds in Mumbai";
const description="Roller, zebra, wooden, Venetian, vertical, bamboo and PVC blinds for homes, offices and industry. Mumbai.";
let metadataBase=new URL("http://localhost:3000");
try{if(process.env.NEXT_PUBLIC_SITE_URL?.trim())metadataBase=new URL(process.env.NEXT_PUBLIC_SITE_URL.trim())}catch{}
export const metadata:Metadata={metadataBase,title,description,icons:{icon:"/images/logo.png",apple:"/images/logo.png"},openGraph:{title,description,type:"website",locale:"en_IN"}};
export default function Layout({children}:{children:React.ReactNode}){
return <html lang="en"><head><meta name="google-site-verification" content="MlCKZMDa4h8Om62EVf-P33QK-N14qvT3cpceorlruy8" /><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=DM+Sans:wght@400;500&display=swap" referrerPolicy="no-referrer"/></head><body className="bg-ivory text-ink font-sans">{children}</body></html>}
=======
const title = "M S Enterprises | Window Blinds in Mumbai";
const description = "Roller, zebra, wooden, Venetian, vertical, bamboo and PVC blinds for homes, offices and industry. Mumbai.";
export const metadata: Metadata = { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"), title, description, icons: { icon: "/images/logo.png", apple: "/images/logo.png" }, openGraph: { title, description, type: "website", locale: "en_IN" } };
export default function Layout({ children }: { children: React.ReactNode }) {
    return <html lang="en"><head><meta name="google-site-verification" content="MlCKZMDa4h8Om62EVf-P33QK-N14qvT3cpceorlruy8" /><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=DM+Sans:wght@400;500&display=swap" /></head><body className="bg-ivory text-ink font-sans">{children}</body></html>
}
>>>>>>> Stashed changes
