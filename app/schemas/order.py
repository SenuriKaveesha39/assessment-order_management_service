from datetime import datetime
from typing import List
from pydantic import BaseModel, Field, ConfigDict
from decimal import Decimal
from app.models.order import OrderStatus

class OrderItemBase(BaseModel):
    product_id: int
    quantity: int = Field(..., gt=0)

class OrderCreate(BaseModel):
    items: List[OrderItemBase] = Field(..., min_length=1)

class OrderItemResponse(OrderItemBase):
    id: int
    price_at_order: Decimal

    model_config = ConfigDict(from_attributes=True)

class OrderResponse(BaseModel):
    id: int
    created_at: datetime
    status: OrderStatus
    items: List[OrderItemResponse]

    model_config = ConfigDict(from_attributes=True)

class OrderStatusUpdate(BaseModel):
    status: OrderStatus
