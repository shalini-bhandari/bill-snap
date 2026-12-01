from uuid import UUID
from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.database.dependencies import get_db
from app.database.models import Receipt, User
from app.schemas.bill import ReceiptCreate, ReceiptResponse
from app.security import get_current_user

router = APIRouter(prefix="/api/receipts", tags=["Receipts"])

@router.post("/", response_model=ReceiptResponse, status_code=status.HTTP_201_CREATED)
def create_receipt(
    payload: ReceiptCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    receipt = Receipt(
        user_id=current_user.id,
        merchant=payload.merchant_name,
        date=payload.bill_date,
        amount=payload.total_amount,
        category=payload.category,
    )

    db.add(receipt)
    db.commit()
    db.refresh(receipt)

    return receipt

@router.get("/", response_model=list[ReceiptResponse])
def get_receipts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    statement = (
        select(Receipt)
        .where(Receipt.user_id == current_user.id)
        .order_by(Receipt.created_at.desc())
    )

    receipts = db.scalars(statement).all()

    return receipts

@router.delete("/{receipt_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_receipt(
    receipt_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    statement = select(Receipt).where(
        Receipt.id == receipt_id,
        Receipt.user_id == current_user.id,
    )

    receipt = db.scalar(statement)

    if receipt is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Receipt not found.",
        )

    db.delete(receipt)
    db.commit()

    return None