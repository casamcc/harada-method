import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/firebase/AuthContext";

export const metadata: Metadata = {
    title: "Ohtani Vision | Harada Method",
    description: "Harada Method Goal Setting Tool",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <head>
                <script src="https://cdn.tailwindcss.com"></script>
            </head>
            <body>
                <AuthProvider>
                    <div id="root">{children}</div>
                </AuthProvider>
            </body>
        </html>
    );
}
