from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import redis
from .models import UserSignup, UserLogin, UserResponse, Token
from .utils import create_access_token, verify_token
from database import RedisDB, get_redis_client

auth_router = APIRouter()
security = HTTPBearer()

def get_db():
    """Get database instance"""
    client = get_redis_client()
    return RedisDB(client)

@auth_router.post("/signup", response_model=Token)
async def signup(user_data: UserSignup, db: RedisDB = Depends(get_db)):
    """Register a new user"""
    # Check if user already exists
    existing_user = db.get_user_by_email(user_data.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create user
    user_id = db.create_user(user_data.email, user_data.password, user_data.full_name)
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create user"
        )
    
    # Get created user
    user = db.get_user(user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve created user"
        )
    
    # Create access token
    token_data = {
        "sub": user["id"],
        "email": user["email"],
        "full_name": user["full_name"],
        "role": user["role"]
    }
    access_token = create_access_token(data=token_data)
    
    user_response = UserResponse(
        id=user["id"],
        email=user["email"],
        full_name=user["full_name"],
        role=user["role"],
        created_at=user.get("created_at")
    )
    
    return Token(access_token=access_token, user=user_response)

@auth_router.post("/login", response_model=Token)
async def login(login_data: UserLogin, db: RedisDB = Depends(get_db)):
    """Login user and return JWT token"""
    # Get user by email
    user = db.get_user_by_email(login_data.email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Verify password
    if not db.verify_password(login_data.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Create access token
    token_data = {
        "sub": user["id"],
        "email": user["email"],
        "full_name": user["full_name"],
        "role": user["role"]
    }
    access_token = create_access_token(data=token_data)
    
    user_response = UserResponse(
        id=user["id"],
        email=user["email"],
        full_name=user["full_name"],
        role=user["role"],
        created_at=user.get("created_at")
    )
    
    return Token(access_token=access_token, user=user_response)

@auth_router.get("/me", response_model=UserResponse)
async def get_current_user_profile(credentials: HTTPAuthorizationCredentials = Depends(security), db: RedisDB = Depends(get_db)):
    """Get current user profile"""
    token = credentials.credentials
    user_data = verify_token(token)
    
    if not user_data:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials"
        )
    
    # Get fresh user data from database
    user = db.get_user(user_data["user_id"])
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return UserResponse(
        id=user["id"],
        email=user["email"],
        full_name=user["full_name"],
        role=user["role"],
        created_at=user.get("created_at")
    )
