# Resume Platform - Full Stack Demo

A comprehensive resume building platform with secure authentication, multiple resume management, and PDF generation capabilities.

## Tech Stack Justification

**Frontend: React + TailwindCSS**
- React provides excellent component-based architecture for complex UI
- TailwindCSS enables rapid, responsive design development
- Perfect for building interactive forms and dashboards

**Backend: FastAPI (Python)**
- FastAPI offers automatic API documentation and validation
- Excellent performance with async support
- Type hints provide better code quality and developer experience

**Database: Redis**
- Fast in-memory storage perfect for session management
- JSON support ideal for flexible resume data structures
- Excellent caching capabilities for better performance

## Features

### MVP Features ✅
- Secure Login/Signup (email + password)
- Resume Builder Form (personal details, education, experience, skills)
- Save multiple resume versions
- Dashboard to view, edit, and manage resumes
- Download resume as basic PDF

### Optional Features 🎯
- Docker & Docker Compose setup
- Role-based authentication
- Multiple PDF templates
- Rich text editing capabilities

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js (for local development)
- Python 3.9+ (for local development)

### Demo Login
- **Email:** hire-me@anshumat.org
- **Password:** HireMe@2025!

### Running with Docker (Recommended)
```bash
# Clone the repository
git clone <repo-url>
cd resume-platform

# Start all services
docker-compose up --build

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs

# To stop the services
docker-compose down
```

### Environment Variables
The application uses the following environment variables (set in docker-compose.yml):

**Backend:**
- `REDIS_URL`: Redis connection URL (default: redis://redis:6379)
- `JWT_SECRET_KEY`: Secret key for JWT tokens (change in production)
- `CORS_ORIGINS`: Allowed CORS origins (default: http://localhost:3000)

**Frontend:**
- `REACT_APP_API_URL`: Backend API URL (default: http://localhost:8000)

### Local Development Setup

#### Backend Setup
```bash
cd backend
pip install -r requirements.txt
redis-server  # Start Redis on default port 6379
uvicorn main:app --reload --port 8000
```

#### Frontend Setup
```bash
cd frontend
npm install
npm start
```

## API Endpoints

### Authentication
- `POST /auth/signup` - Register new user
- `POST /auth/login` - Login & return JWT token
- `GET /auth/me` - Get current user profile

### Resume Management
- `POST /resume` - Create new resume version
- `GET /resume` - Get all user resumes
- `PUT /resume/{id}` - Update specific resume
- `DELETE /resume/{id}` - Delete specific resume
- `GET /resume/{id}/pdf` - Download resume as PDF

## Project Structure
```
resume-platform/
├── frontend/          # React frontend application
├── backend/           # FastAPI backend application
├── docker-compose.yml # Docker orchestration
└── README.md         # This file
```


## Architecture Overview

### Backend Architecture
- **FastAPI Framework**: Modern, fast web framework for building APIs
- **Redis Database**: In-memory data structure store for high performance
- **JWT Authentication**: Secure token-based authentication system
- **PDF Generation**: ReportLab for creating professional PDF resumes
- **Modular Design**: Separate modules for auth, resume management, and utilities

### Frontend Architecture
- **React**: Component-based UI library for interactive interfaces
- **React Router**: Client-side routing for SPA navigation
- **React Hook Form**: Efficient form management with validation
- **TailwindCSS**: Utility-first CSS framework for rapid styling
- **Axios**: HTTP client for API communication
- **Context API**: State management for authentication

## Security Features
- JWT-based authentication with secure token handling
- Password hashing with bcrypt (industry standard)
- Input validation and sanitization on both frontend and backend
- CORS configuration for secure cross-origin requests
- Protected routes with authentication middleware
- Secure session management with token expiration

## Testing the Application

### Manual Testing Checklist
1. **Authentication Flow**
   - [x] User registration with validation
   - [x] User login with demo credentials
   - [x] JWT token handling and persistence
   - [x] Protected route access control

2. **Resume Management**
   - [x] Create new resume with all sections
   - [x] Edit existing resume data
   - [x] Delete resume with confirmation
   - [x] View resume list on dashboard

3. **PDF Generation**
   - [x] Download resume as formatted PDF
   - [x] PDF includes all resume sections
   - [x] Professional PDF layout and styling

### Performance Considerations
- Redis for fast data retrieval and caching
- Optimized React components with proper state management
- Lazy loading for better initial page load
- Efficient form handling with React Hook Form
- Responsive design for all device sizes

## Deployment Notes

### Production Considerations
1. **Security**: Change JWT_SECRET_KEY in production
2. **Environment**: Set appropriate CORS origins
3. **Database**: Consider Redis persistence configuration
4. **SSL**: Enable HTTPS for production deployment
5. **Monitoring**: Add logging and error tracking

### Scaling Considerations
- Redis can be clustered for high availability
- FastAPI supports async operations for better performance
- Frontend can be served from CDN for global distribution
- Docker containers can be orchestrated with Kubernetes

## Known Limitations & Future Enhancements

### Current Limitations
- Basic PDF template (single style)
- Skills input as comma-separated strings
- No real-time collaboration features
- Limited file upload capabilities

### Potential Enhancements
- Multiple PDF templates and themes
- Rich text editor for resume sections
- Shareable public resume links
- Profile picture upload and management
- Resume analytics and viewing statistics
- Export to other formats (Word, HTML)
- Integration with job boards
- AI-powered resume suggestions

---

**Built with ❤️ for the Full Stack Developer Internship Demo Assignment**

This project demonstrates proficiency in:
- Full-stack development (Frontend + Backend + Database)
- Modern web technologies and best practices
- API design and implementation
- User authentication and security
- Database design and optimization
- Docker containerization
- Professional documentation and code organization
