'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

interface Product {
    id: number;
    name: string;
    price: number;
    stock_quantity: number;
}

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [cart, setCart] = useState<{ [key: number]: number }>({});
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchProducts();
    }, []);

    async function fetchProducts() {
        try {
            const res = await api.get('/products/');
            setProducts(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    function addToCart(productId: number) {
        setCart((prev) => ({
            ...prev,
            [productId]: (prev[productId] || 0) + 1,
        }));
    }

    function removeFromCart(productId: number) {
        setCart((prev) => {
            const newCart = { ...prev };
            if (newCart[productId] > 1) {
                newCart[productId]--;
            } else {
                delete newCart[productId];
            }
            return newCart;
        });
    }

    async function handleCheckout() {
        setSubmitting(true);
        const items = Object.entries(cart).map(([productId, quantity]) => ({
            product_id: parseInt(productId),
            quantity,
        }));

        try {
            await api.post('/orders/', { items });
            alert('Order placed successfully!');
            setCart({});
            fetchProducts(); // Refresh stock
        } catch (err: any) {
            alert('Failed to place order: ' + (err.response?.data?.detail || err.message));
        } finally {
            setSubmitting(false);
        }
    }

    const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);

    if (loading) return <div className="p-8 text-center">Loading products...</div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Products</h1>
                {totalItems > 0 && (
                    <Button onClick={handleCheckout} disabled={submitting}>
                        {submitting ? 'Processing...' : `Checkout (${totalItems} items)`}
                    </Button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((product) => (
                    <div
                        key={product.id}
                        className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden transition-all hover:shadow-md"
                    >
                        <div className="p-6 space-y-4">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-semibold text-xl leading-none tracking-tight">
                                        {product.name}
                                    </h3>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Stock: {product.stock_quantity}
                                    </p>
                                </div>
                                <div className="font-bold text-lg text-primary">
                                    {formatPrice(product.price)}
                                </div>
                            </div>
                        </div>
                        <div className="p-6 pt-0 flex items-center justify-between bg-muted/20">
                            {cart[product.id] ? (
                                <div className="flex items-center gap-3 w-full">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => removeFromCart(product.id)}
                                    >
                                        -
                                    </Button>
                                    <span className="font-mono w-4 text-center">
                                        {cart[product.id]}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => addToCart(product.id)}
                                        disabled={cart[product.id] >= product.stock_quantity}
                                    >
                                        +
                                    </Button>
                                </div>
                            ) : (
                                <Button
                                    className="w-full"
                                    onClick={() => addToCart(product.id)}
                                    disabled={product.stock_quantity === 0}
                                >
                                    {product.stock_quantity === 0 ? 'Out of Stock' : 'Add to Order'}
                                </Button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
