import "@/styles/globals.css";

import { type Metadata } from "next";
import { Geist } from "next/font/google";

import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
	title: "RTC",
	description: "real time communication website",
};

const geist = Geist({
	subsets: ["latin"],
	variable: "--font-geist-sans",
});

export default function RootLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<html lang="en" className={`${geist.variable} dark`}>
			<body>
				<Toaster position="top-right" richColors />
				{children}
			</body>
		</html>
	);
}
