import uuid
from pydantic import BaseModel, EmailStr, Field, ConfigDict

class UserSignup(BaseModel):
    name: str = Field(min_length=2, mac_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

class UserResponse(BaseModel):
    id: uuid.UUID
    name: str
    email: EmailStr

    model_config = ConfigDict(from_attributes=True)