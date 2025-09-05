from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import Response
import hashlib
import time
from typing import List
from .models import ResumeCreate, ResumeUpdate, ResumeResponse, ResumeListItem
from .pdf_generator import generate_pdf
from auth.utils import verify_token
from database import RedisDB, get_redis_client

resume_router = APIRouter()
security = HTTPBearer()

def get_db():
    """Get database instance"""
    client = get_redis_client()
    return RedisDB(client)

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Get current authenticated user"""
    token = credentials.credentials
    user_data = verify_token(token)
    if not user_data:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials"
        )
    return user_data

@resume_router.post("/", response_model=ResumeResponse)
async def create_resume(
    resume_data: ResumeCreate,
    current_user = Depends(get_current_user),
    db: RedisDB = Depends(get_db)
):
    """Create a new resume"""
    # Generate resume ID
    timestamp = str(int(time.time()))
    resume_id = hashlib.sha256(f"{current_user['user_id']}{resume_data.title}{timestamp}".encode()).hexdigest()[:16]
    
    # Prepare resume data
    resume_dict = {
        "id": resume_id,
        "user_id": current_user["user_id"],
        "title": resume_data.title,
        "personal_info": resume_data.personal_info.dict(),
        "education": [edu.dict() for edu in resume_data.education],
        "experience": [exp.dict() for exp in resume_data.experience],
        "projects": [proj.dict() for proj in resume_data.projects],
        "skills": [skill.dict() for skill in resume_data.skills],
        "certificates": [cert.dict() for cert in resume_data.certificates],
        "additional_sections": resume_data.additional_sections,
        "created_at": int(time.time()),
        "updated_at": int(time.time())
    }
    
    # Save to database
    if not db.set_resume(resume_id, resume_dict):
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create resume"
        )
    
    return ResumeResponse(**resume_dict)

@resume_router.get("/", response_model=List[ResumeListItem])
async def get_resumes(
    current_user = Depends(get_current_user),
    db: RedisDB = Depends(get_db)
):
    """Get all resumes for the current user"""
    resumes = db.get_user_resumes(current_user["user_id"])
    
    return [
        ResumeListItem(
            id=resume["id"],
            title=resume["title"],
            created_at=resume["created_at"],
            updated_at=resume["updated_at"],
            personal_info=resume["personal_info"]
        )
        for resume in resumes
    ]

@resume_router.get("/{resume_id}", response_model=ResumeResponse)
async def get_resume(
    resume_id: str,
    current_user = Depends(get_current_user),
    db: RedisDB = Depends(get_db)
):
    """Get a specific resume by ID"""
    resume = db.get_resume(resume_id)
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found"
        )
    
    # Check if user owns this resume
    if resume["user_id"] != current_user["user_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    return ResumeResponse(**resume)

@resume_router.put("/{resume_id}", response_model=ResumeResponse)
async def update_resume(
    resume_id: str,
    resume_update: ResumeUpdate,
    current_user = Depends(get_current_user),
    db: RedisDB = Depends(get_db)
):
    """Update a specific resume"""
    # Get existing resume
    resume = db.get_resume(resume_id)
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found"
        )
    
    # Check if user owns this resume
    if resume["user_id"] != current_user["user_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    # Update only provided fields
    update_data = resume_update.dict(exclude_unset=True)
    
    for field, value in update_data.items():
        if field == "personal_info" and value:
            resume[field] = value.dict()
        elif field in ["education", "experience", "projects", "skills", "certificates"] and value is not None:
            resume[field] = [item.dict() for item in value]
        elif value is not None:
            resume[field] = value
    
    # Update timestamp
    resume["updated_at"] = int(time.time())
    
    # Save to database
    if not db.set_resume(resume_id, resume):
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update resume"
        )
    
    return ResumeResponse(**resume)

@resume_router.delete("/{resume_id}")
async def delete_resume(
    resume_id: str,
    current_user = Depends(get_current_user),
    db: RedisDB = Depends(get_db)
):
    """Delete a specific resume"""
    # Get existing resume
    resume = db.get_resume(resume_id)
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found"
        )
    
    # Check if user owns this resume
    if resume["user_id"] != current_user["user_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    # Delete from database
    if not db.delete_resume(resume_id):
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete resume"
        )
    
    return {"message": "Resume deleted successfully"}

@resume_router.get("/{resume_id}/pdf")
async def download_resume_pdf(
    resume_id: str,
    current_user = Depends(get_current_user),
    db: RedisDB = Depends(get_db)
):
    """Download resume as PDF"""
    # Get resume
    resume = db.get_resume(resume_id)
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found"
        )
    
    # Check if user owns this resume
    if resume["user_id"] != current_user["user_id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    try:
        # Generate PDF
        pdf_content = generate_pdf(resume)
        
        # Return PDF response
        return Response(
            content=pdf_content,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename={resume['title'].replace(' ', '_')}_resume.pdf"
            }
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate PDF: {str(e)}"
        )
