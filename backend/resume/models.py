from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

class PersonalInfo(BaseModel):
    full_name: str = Field(..., min_length=2)
    email: str
    phone: Optional[str] = None
    address: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    website: Optional[str] = None
    summary: Optional[str] = None

class Education(BaseModel):
    institution: str = Field(..., min_length=2)
    degree: str = Field(..., min_length=2)
    field_of_study: Optional[str] = None
    start_date: str  # Format: "YYYY-MM" or "YYYY"
    end_date: Optional[str] = None  # Format: "YYYY-MM" or "YYYY" or "Present"
    gpa: Optional[str] = None
    description: Optional[str] = None

class Experience(BaseModel):
    company: str = Field(..., min_length=2)
    position: str = Field(..., min_length=2)
    location: Optional[str] = None
    start_date: str  # Format: "YYYY-MM" or "YYYY"
    end_date: Optional[str] = None  # Format: "YYYY-MM" or "YYYY" or "Present"
    description: Optional[str] = None
    achievements: Optional[List[str]] = []

class Project(BaseModel):
    name: str = Field(..., min_length=2)
    description: str
    technologies: Optional[List[str]] = []
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    url: Optional[str] = None
    github: Optional[str] = None

class Skill(BaseModel):
    category: str = Field(..., min_length=2)  # e.g., "Programming Languages", "Frameworks"
    skills: List[str] = Field(..., min_items=1)

class Certificate(BaseModel):
    name: str = Field(..., min_length=2)
    issuer: str = Field(..., min_length=2)
    date: Optional[str] = None
    expiry_date: Optional[str] = None
    credential_id: Optional[str] = None
    url: Optional[str] = None

class ResumeCreate(BaseModel):
    title: str = Field(..., min_length=2, description="Resume title/version name")
    personal_info: PersonalInfo
    education: Optional[List[Education]] = []
    experience: Optional[List[Experience]] = []
    projects: Optional[List[Project]] = []
    skills: Optional[List[Skill]] = []
    certificates: Optional[List[Certificate]] = []
    additional_sections: Optional[Dict[str, Any]] = {}  # For custom sections

class ResumeUpdate(BaseModel):
    title: Optional[str] = None
    personal_info: Optional[PersonalInfo] = None
    education: Optional[List[Education]] = None
    experience: Optional[List[Experience]] = None
    projects: Optional[List[Project]] = None
    skills: Optional[List[Skill]] = None
    certificates: Optional[List[Certificate]] = None
    additional_sections: Optional[Dict[str, Any]] = None

class ResumeResponse(BaseModel):
    id: str
    user_id: str
    title: str
    personal_info: PersonalInfo
    education: List[Education]
    experience: List[Experience]
    projects: List[Project]
    skills: List[Skill]
    certificates: List[Certificate]
    additional_sections: Dict[str, Any]
    created_at: int
    updated_at: int

class ResumeListItem(BaseModel):
    id: str
    title: str
    created_at: int
    updated_at: int
    personal_info: PersonalInfo  # For displaying name/email in list
