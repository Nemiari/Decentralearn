import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { Toaster } from "sonner"

import { AppProvider } from '@/components/providers/data/app-provider'
import { ModalProvider } from "@/components/providers/modal-provider"
import { AuthProvider } from "@/components/providers/data/auth-provider"
import { TaskProvider } from "@/components/providers/data/task-provider"

import "./global.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
	title: "DecentraLearn",
	description: "Web3 Learn2Earn Task Management App",
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en">
			<body className={inter.className}>
				<ModalProvider>
					<AuthProvider>
						<TaskProvider>
							<AppProvider>
								{children}
							</AppProvider>
						</TaskProvider>
					</AuthProvider>
				</ModalProvider>

				<Toaster />
			</body>
		</html>
	)
}
