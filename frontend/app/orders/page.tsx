'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { cn, formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

interface OrderItem {
    id: number;
    product_id: number;
    quantity: number;
    price_at_order: number;
}

interface Order {
    id: number;
    created_at: string;
    status: 'Pending' | 'Shipped' | 'Cancelled';
    items: OrderItem[];
}

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<number | null>(null);

    useEffect(() => {
        fetchOrders();
    }, []);

    async function fetchOrders() {
        try {
            const res = await api.get('/orders/');
            setOrders(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    async function shipOrder(orderId: number) {
        setProcessingId(orderId);
        try {
            await api.patch(`/orders/${orderId}/status`, { status: 'Shipped' });
            fetchOrders();
        } catch (err: any) {
            alert('Failed to update status');
        } finally {
            setProcessingId(null);
        }
    }

    if (loading) return <div className="p-8 text-center">Loading orders...</div>;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Order Dashboard</h1>

            <div className="rounded-md border">
                <div className="w-full overflow-auto">
                    <table className="w-full caption-bottom text-sm text-left">
                        <thead className="[&_tr]:border-b">
                            <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">
                                    Order ID
                                </th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">
                                    Date
                                </th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">
                                    Status
                                </th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">
                                    Items
                                </th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground">
                                    Total
                                </th>
                                <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="[&_tr:last-child]:border-0">
                            {orders.map((order) => {
                                const total = order.items.reduce(
                                    (acc, item) => acc + item.price_at_order * item.quantity,
                                    0
                                );
                                return (
                                    <tr
                                        key={order.id}
                                        className="border-b transition-colors hover:bg-muted/50"
                                    >
                                        <td className="p-4 align-middle font-medium">#{order.id}</td>
                                        <td className="p-4 align-middle">
                                            {new Date(order.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="p-4 align-middle">
                                            <span
                                                className={cn(
                                                    'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
                                                    {
                                                        'border-transparent bg-yellow-500/15 text-yellow-600':
                                                            order.status === 'Pending',
                                                        'border-transparent bg-green-500/15 text-green-600':
                                                            order.status === 'Shipped',
                                                        'border-transparent bg-red-500/15 text-red-600':
                                                            order.status === 'Cancelled',
                                                    }
                                                )}
                                            >
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="p-4 align-middle">
                                            {order.items.length} items
                                        </td>
                                        <td className="p-4 align-middle font-mono">
                                            {formatPrice(total)}
                                        </td>
                                        <td className="p-4 align-middle text-right">
                                            {order.status === 'Pending' && (
                                                <Button
                                                    size="sm"
                                                    onClick={() => shipOrder(order.id)}
                                                    disabled={processingId === order.id}
                                                >
                                                    {processingId === order.id ? '...' : 'Ship Order'}
                                                </Button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
