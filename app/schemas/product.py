from pydantic import BaseModel, Field, ConfigDict
from decimal import Decimal

class ProductBase(BaseModel):
    name: str = Field(..., min_length=1, description="Name of the product")
    price: Decimal = Field(..., gt=0, decimal_places=2, description="Price of the product")
    stock_quantity: int = Field(..., ge=0, description="Current stock quantity")

class ProductCreate(ProductBase):
    pass

class ProductResponse(ProductBase):
    id: int

    model_config = ConfigDict(from_attributes=True)
