import Link from 'next/link'
import { Button } from '@/components/ui/Button'

export default function Home() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 text-center">
            <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
                Manage your Inventory with <span className="text-primary">Confidence</span>
            </h1>
            <p className="max-w-[700px] text-lg text-muted-foreground">
                A high-performance system to track stock, process orders, and manage shipments in real-time.
            </p>
            <div className="flex gap-4">
                <Link href="/products">
                    <Button size="lg">Browse Products</Button>
                </Link>
                <Link href="/orders">
                    <Button variant="outline" size="lg">View Orders</Button>
                </Link>
            </div>
        </div>
    )
}
