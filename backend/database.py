import redis
import json
import os
from typing import Optional, Dict, Any
from passlib.context import CryptContext
import hashlib

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_redis_client():
    """Get Redis client connection"""
    redis_url = os.getenv("REDIS_URL", "redis://localhost:6379")
    return redis.from_url(redis_url, decode_responses=True)

class RedisDB:
    def __init__(self, client: redis.Redis):
        self.client = client
    
    def set_user(self, user_id: str, user_data: Dict[str, Any]) -> bool:
        """Store user data"""
        try:
            key = f"user:{user_id}"
            return self.client.set(key, json.dumps(user_data))
        except Exception:
            return False
    
    def get_user(self, user_id: str) -> Optional[Dict[str, Any]]:
        """Get user data by ID"""
        try:
            key = f"user:{user_id}"
            data = self.client.get(key)
            return json.loads(data) if data else None
        except Exception:
            return None
    
    def get_user_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        """Get user data by email"""
        try:
            # Create email hash for lookup
            email_hash = hashlib.sha256(email.lower().encode()).hexdigest()
            user_id = self.client.get(f"email:{email_hash}")
            if user_id:
                return self.get_user(user_id)
            return None
        except Exception:
            return None
    
    def create_user(self, email: str, password: str, full_name: str) -> Optional[str]:
        """Create a new user"""
        try:
            # Check if user already exists
            if self.get_user_by_email(email):
                return None
            
            # Generate user ID
            user_id = hashlib.sha256(f"{email}{password}".encode()).hexdigest()[:16]
            
            # Hash password
            hashed_password = pwd_context.hash(password)
            
            # Create user data
            user_data = {
                "id": user_id,
                "email": email.lower(),
                "full_name": full_name,
                "password_hash": hashed_password,
                "created_at": self.client.time()[0],
                "role": "user"
            }
            
            # Store user
            if self.set_user(user_id, user_data):
                # Create email lookup
                email_hash = hashlib.sha256(email.lower().encode()).hexdigest()
                self.client.set(f"email:{email_hash}", user_id)
                return user_id
            
            return None
        except Exception:
            return None
    
    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        """Verify password"""
        return pwd_context.verify(plain_password, hashed_password)
    
    def set_resume(self, resume_id: str, resume_data: Dict[str, Any]) -> bool:
        """Store resume data"""
        try:
            key = f"resume:{resume_id}"
            return self.client.set(key, json.dumps(resume_data))
        except Exception:
            return False
    
    def get_resume(self, resume_id: str) -> Optional[Dict[str, Any]]:
        """Get resume data by ID"""
        try:
            key = f"resume:{resume_id}"
            data = self.client.get(key)
            return json.loads(data) if data else None
        except Exception:
            return None
    
    def get_user_resumes(self, user_id: str) -> list:
        """Get all resumes for a user"""
        try:
            pattern = f"resume:*"
            resume_keys = self.client.keys(pattern)
            resumes = []
            
            for key in resume_keys:
                resume_data = self.client.get(key)
                if resume_data:
                    resume = json.loads(resume_data)
                    if resume.get("user_id") == user_id:
                        resumes.append(resume)
            
            return sorted(resumes, key=lambda x: x.get("updated_at", 0), reverse=True)
        except Exception:
            return []
    
    def delete_resume(self, resume_id: str) -> bool:
        """Delete resume"""
        try:
            key = f"resume:{resume_id}"
            return bool(self.client.delete(key))
        except Exception:
            return False

async def seed_demo_user(redis_client: redis.Redis):
    """Seed the demo user for testing"""
    db = RedisDB(redis_client)
    
    # Demo user credentials
    demo_email = "hire-me@anshumat.org"
    demo_password = "HireMe@2025!"
    demo_name = "Demo User"
    
    # Check if demo user already exists
    existing_user = db.get_user_by_email(demo_email)
    if not existing_user:
        user_id = db.create_user(demo_email, demo_password, demo_name)
        if user_id:
            print(f"Demo user created successfully with ID: {user_id}")
        else:
            print("Failed to create demo user")
    else:
        print("Demo user already exists")
