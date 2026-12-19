from pydantic import BaseModel, Field


class RegisterRequest(BaseModel):
    username: str = Field(max_length=60)
    password: str = Field(max_length=200)
    invite: str = Field(default="", max_length=100)


class LoginRequest(BaseModel):
    username: str = Field(max_length=60)
    password: str = Field(max_length=200)


class AuthResponse(BaseModel):
    token: str
    username: str


class AuthConfig(BaseModel):
    invite_required: bool
