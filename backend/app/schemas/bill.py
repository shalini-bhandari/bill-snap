import uuid
from typing import Optional, Literal
from datetime import date, datetime
from decimal import Decimal
from pydantic import BaseModel, Field, ConfigDict


class FieldConfidence(BaseModel):
    is_bill: float = Field(ge=0, le=1)
    merchant_name: float = Field(ge=0, le=1)
    bill_date: float = Field(ge=0, le=1)
    total_amount: float = Field(ge=0, le=1)
    category: float = Field(ge=0, le=1)


class BillAnalysis(BaseModel):
    is_bill: bool

    merchant_name: Optional[str] = None
    bill_date: Optional[str] = None
    total_amount: Optional[float] = None

    category: Optional[
        Literal["Food", "Utilities", "Groceries"]
    ] = None

    confidence: FieldConfidence

class ReceiptCreate(BaseModel):
    merchant_name: Optional[str] = Field(
        default=None,
        max_length=225
    )
    bill_date: Optional[date] = None
    total_amount: Optional[Decimal] = Field(
        default=None,
        ge=0,
        max_digits=12,
        decimal_places=2
    )
    category: Optional[
        Literal["Food", "Utilities", "Groceries"]
    ] = None

class ReceiptResponse(BaseModel):
    id: uuid.UUID

    merchant_name: Optional[str] = Field(
        default=None,
        validation_alias="merchant"
    )

    bill_date: Optional[date] = Field(
        default=None,
        validation_alias="date"
    )

    total_amount: Optional[Decimal] = Field(
        default=None,
        validation_alias="amount"
    )

    category: Optional[Literal["Food", "Utilities", "Groceries"]] = None
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)