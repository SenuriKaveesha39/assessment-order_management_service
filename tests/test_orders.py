import pytest
from httpx import AsyncClient
from app.models.product import Product

@pytest.mark.asyncio
async def test_create_order_success(async_client: AsyncClient, db_session):
    # 1. Create a Product
    product = Product(name="Test Product", price=100.0, stock_quantity=10)
    db_session.add(product)
    await db_session.commit()
    await db_session.refresh(product)
    
    # 2. Create Order
    payload = {
        "items": [
            {"product_id": product.id, "quantity": 2}
        ]
    }
    response = await async_client.post("/orders/", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["status"] == "Pending"
    assert len(data["items"]) == 1
    assert data["items"][0]["quantity"] == 2
    
    # 3. Verify Stock Reduction
    await db_session.refresh(product)
    assert product.stock_quantity == 8

@pytest.mark.asyncio
async def test_create_order_insufficient_stock(async_client: AsyncClient, db_session):
    # 1. Create a Product
    product = Product(name="Limited Stock Product", price=50.0, stock_quantity=5)
    db_session.add(product)
    await db_session.commit()
    await db_session.refresh(product)
    
    # 2. Try to Order more than stock
    payload = {
        "items": [
            {"product_id": product.id, "quantity": 10}
        ]
    }
    response = await async_client.post("/orders/", json=payload)
    assert response.status_code == 400
    assert "Insufficient stock" in response.json()["detail"]
    
    # 3. Verify Stock Unchanged
    await db_session.refresh(product)
    assert product.stock_quantity == 5
