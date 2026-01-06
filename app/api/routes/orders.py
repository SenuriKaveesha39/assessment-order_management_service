from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.api import deps
from app.models.order import Order, OrderItem, OrderStatus
from app.models.product import Product
from app.schemas.order import OrderCreate, OrderResponse, OrderStatusUpdate
from typing import List

router = APIRouter()

@router.post("/", response_model=OrderResponse, status_code=201)
async def create_order(
    order_in: OrderCreate,
    db: AsyncSession = Depends(deps.get_db)
):
    # Start transaction (FastAPI dependency usually starts one, but we ensuring logic here)
    # Note: async session in dependency is already in a transaction context if configured,
    # but we need to handle potential rollbacks explicitly or rely on exception propagation.
    
    # 1. Collect Product IDs and Quantities
    product_ids = [item.product_id for item in order_in.items]
    
    # 2. Lock Products for Update to prevent race conditions
    # We use with_for_update() to lock rows until commit
    stmt = select(Product).where(Product.id.in_(product_ids)).with_for_update()
    result = await db.execute(stmt)
    products = result.scalars().all()
    
    products_map = {p.id: p for p in products}
    
    # 3. Validate Stock and Calculate Totals
    order_items_data = []
    
    for item in order_in.items:
        if item.product_id not in products_map:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, 
                detail=f"Product {item.product_id} not found"
            )
        
        product = products_map[item.product_id]
        
        if product.stock_quantity < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for product {product.name} (ID: {product.id})"
            )
        
        # Deduct stock
        product.stock_quantity -= item.quantity
        
        # Prepare OrderItem
        order_items_data.append(OrderItem(
            product_id=product.id,
            quantity=item.quantity,
            price_at_order=product.price
        ))
        
        # SQLAlchemy tracks changes to 'product' instance, will update on commit
    
    # 4. Create Order
    new_order = Order(
        items=order_items_data,
        status=OrderStatus.PENDING
    )
    
    db.add(new_order)
    
    try:
        await db.commit()
        await db.refresh(new_order)
        # Eager load items for response
        # In async, we might need to explicitly load if not set in lazy='selectin' options
        # But our relations are standard. Let's ensure items are loaded.
        # Actually, we can just return new_order and Pydantic will read from attributes. 
        # Since 'expire_on_commit=False', attributes should be available if loaded.
        # We might need to refresh with items.
        stmt = select(Order).where(Order.id == new_order.id).options(select(Order.items))
        # Better: let's rely on relationship config or explicit query
        
        # Re-fetching with items to ensure response model is happy
        # (Though we constructed it, IDs need to be generated)
        result = await db.execute(
            select(Order).where(Order.id == new_order.id).execution_options(populate_existing=True)
        )
        return result.scalars().first()
        
    except Exception as e:
        await db.rollback()
        raise e

@router.get("/", response_model=List[OrderResponse])
async def list_orders(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(deps.get_db)
):
    stmt = select(Order).offset(skip).limit(limit).order_by(Order.created_at.desc())
    # We need to ensure items are loaded if we want to show them or at least count them
    # For a list, maybe we just want the order details. But OrderResponse includes items.
    # Let's use selectinload to be efficient
    from sqlalchemy.orm import selectinload
    stmt = stmt.options(selectinload(Order.items))
    
    result = await db.execute(stmt)
    return result.scalars().all()

@router.get("/{order_id}", response_model=OrderResponse)
async def get_order(
    order_id: int,
    db: AsyncSession = Depends(deps.get_db)
):
    stmt = select(Order).where(Order.id == order_id).options(selectinload(Order.items))
    result = await db.execute(stmt)
    order = result.scalars().first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

@router.patch("/{order_id}/status", response_model=OrderResponse)
async def update_order_status(
    order_id: int,
    status_update: OrderStatusUpdate,
    db: AsyncSession = Depends(deps.get_db)
):
    stmt = select(Order).where(Order.id == order_id)
    result = await db.execute(stmt)
    order = result.scalars().first()
    
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    # Validate Transitions
    current = order.status
    new = status_update.status
    
    if current == OrderStatus.CANCELLED and new == OrderStatus.SHIPPED:
        raise HTTPException(status_code=400, detail="Cannot ship a cancelled order")
    
    # (Optional) Return inventory logic if needed for cancellation?
    # Requirements didn't specify returning stock on cancel, but good practice.
    # For now, stick to simplified core requirements.
    
    order.status = new
    await db.commit()
    await db.refresh(order)
    return order
