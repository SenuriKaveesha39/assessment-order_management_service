import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Link from 'next/link'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
    title: 'Logistics Pro',
    description: 'Inventory Management System',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <div className="min-h-screen flex flex-col">
                    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
                        <div className="container flex h-16 items-center max-w-7xl mx-auto px-4">
                            <div className="mr-8 hidden md:flex">
                                <Link href="/" className="mr-6 flex items-center space-x-2 font-bold text-xl">
                                    📦 Logistics Pro
                                </Link>
                                <nav className="flex items-center space-x-6 text-sm font-medium">
                                    <Link href="/products" className="transition-colors hover:text-foreground/80 text-foreground/60">
                                        Products
                                    </Link>
                                    <Link href="/orders" className="transition-colors hover:text-foreground/80 text-foreground/60">
                                        Orders
                                    </Link>
                                </nav>
                            </div>
                        </div>
                    </header>
                    <main className="flex-1 container max-w-7xl mx-auto py-6 px-4">
                        {children}
                    </main>
                </div>
            </body>
        </html>
    )
}
