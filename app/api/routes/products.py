from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.api import deps
from app.models.product import Product
from app.schemas.product import ProductCreate, ProductResponse
from typing import List

router = APIRouter()

@router.post("/", response_model=ProductResponse, status_code=201)
async def create_product(
    product_in: ProductCreate,
    db: AsyncSession = Depends(deps.get_db)
):
    product = Product(**product_in.model_dump())
    db.add(product)
    await db.commit()
    await db.refresh(product)
    return product

@router.get("/", response_model=List[ProductResponse])
async def list_products(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(deps.get_db)
):
    # Using explicit select for better typing support with SQLAlchemy 2.0
    result = await db.execute(select(Product).offset(skip).limit(limit))
    return result.scalars().all()
