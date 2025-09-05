from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib.colors import black, darkblue, grey
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY
from io import BytesIO
from typing import Dict, Any, List

def generate_pdf(resume_data: Dict[str, Any]) -> bytes:
    """Generate PDF from resume data"""
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=0.75*inch,
        leftMargin=0.75*inch,
        topMargin=0.75*inch,
        bottomMargin=0.75*inch
    )
    
    # Get styles
    styles = getSampleStyleSheet()
    
    # Create custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=20,
        textColor=darkblue,
        spaceAfter=6,
        alignment=TA_CENTER
    )
    
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=darkblue,
        spaceAfter=6,
        spaceBefore=12,
        borderWidth=1,
        borderColor=darkblue,
        borderPadding=3
    )
    
    normal_style = ParagraphStyle(
        'CustomNormal',
        parent=styles['Normal'],
        fontSize=10,
        spaceAfter=6
    )
    
    contact_style = ParagraphStyle(
        'ContactInfo',
        parent=styles['Normal'],
        fontSize=9,
        alignment=TA_CENTER,
        spaceAfter=12
    )
    
    # Build content
    story = []
    
    # Personal Information Header
    personal_info = resume_data.get('personal_info', {})
    
    # Name
    story.append(Paragraph(personal_info.get('full_name', 'No Name'), title_style))
    
    # Contact Information
    contact_parts = []
    if personal_info.get('email'):
        contact_parts.append(personal_info['email'])
    if personal_info.get('phone'):
        contact_parts.append(personal_info['phone'])
    if personal_info.get('address'):
        contact_parts.append(personal_info['address'])
    
    if contact_parts:
        story.append(Paragraph(' | '.join(contact_parts), contact_style))
    
    # Links
    links = []
    if personal_info.get('linkedin'):
        links.append(f"LinkedIn: {personal_info['linkedin']}")
    if personal_info.get('github'):
        links.append(f"GitHub: {personal_info['github']}")
    if personal_info.get('website'):
        links.append(f"Website: {personal_info['website']}")
    
    if links:
        story.append(Paragraph(' | '.join(links), contact_style))
    
    # Summary
    if personal_info.get('summary'):
        story.append(Paragraph("Professional Summary", heading_style))
        story.append(Paragraph(personal_info['summary'], normal_style))
    
    # Experience Section
    experience = resume_data.get('experience', [])
    if experience:
        story.append(Paragraph("Professional Experience", heading_style))
        
        for exp in experience:
            # Job Title and Company
            job_title = f"<b>{exp.get('position', 'Position')}</b> - {exp.get('company', 'Company')}"
            if exp.get('location'):
                job_title += f" ({exp['location']})"
            story.append(Paragraph(job_title, normal_style))
            
            # Date range
            date_range = exp.get('start_date', '')
            if exp.get('end_date'):
                date_range += f" - {exp['end_date']}"
            else:
                date_range += " - Present"
            
            if date_range.strip():
                story.append(Paragraph(f"<i>{date_range}</i>", normal_style))
            
            # Description
            if exp.get('description'):
                story.append(Paragraph(exp['description'], normal_style))
            
            # Achievements
            if exp.get('achievements'):
                for achievement in exp['achievements']:
                    story.append(Paragraph(f"• {achievement}", normal_style))
            
            story.append(Spacer(1, 6))
    
    # Education Section
    education = resume_data.get('education', [])
    if education:
        story.append(Paragraph("Education", heading_style))
        
        for edu in education:
            # Degree and Institution
            degree_info = f"<b>{edu.get('degree', 'Degree')}</b>"
            if edu.get('field_of_study'):
                degree_info += f" in {edu['field_of_study']}"
            degree_info += f" - {edu.get('institution', 'Institution')}"
            story.append(Paragraph(degree_info, normal_style))
            
            # Date range
            date_range = edu.get('start_date', '')
            if edu.get('end_date'):
                date_range += f" - {edu['end_date']}"
            
            if date_range.strip():
                story.append(Paragraph(f"<i>{date_range}</i>", normal_style))
            
            # GPA
            if edu.get('gpa'):
                story.append(Paragraph(f"GPA: {edu['gpa']}", normal_style))
            
            # Description
            if edu.get('description'):
                story.append(Paragraph(edu['description'], normal_style))
            
            story.append(Spacer(1, 6))
    
    # Skills Section
    skills = resume_data.get('skills', [])
    if skills:
        story.append(Paragraph("Skills", heading_style))
        
        for skill_category in skills:
            category = skill_category.get('category', 'Skills')
            skills_list = skill_category.get('skills', [])
            if skills_list:
                story.append(Paragraph(f"<b>{category}:</b> {', '.join(skills_list)}", normal_style))
    
    # Projects Section
    projects = resume_data.get('projects', [])
    if projects:
        story.append(Paragraph("Projects", heading_style))
        
        for project in projects:
            # Project name
            project_title = f"<b>{project.get('name', 'Project')}</b>"
            if project.get('url'):
                project_title += f" - {project['url']}"
            story.append(Paragraph(project_title, normal_style))
            
            # Technologies
            if project.get('technologies'):
                tech_text = f"<i>Technologies: {', '.join(project['technologies'])}</i>"
                story.append(Paragraph(tech_text, normal_style))
            
            # Description
            if project.get('description'):
                story.append(Paragraph(project['description'], normal_style))
            
            story.append(Spacer(1, 6))
    
    # Certificates Section
    certificates = resume_data.get('certificates', [])
    if certificates:
        story.append(Paragraph("Certifications", heading_style))
        
        for cert in certificates:
            cert_info = f"<b>{cert.get('name', 'Certificate')}</b> - {cert.get('issuer', 'Issuer')}"
            if cert.get('date'):
                cert_info += f" ({cert['date']})"
            story.append(Paragraph(cert_info, normal_style))
            
            if cert.get('credential_id'):
                story.append(Paragraph(f"Credential ID: {cert['credential_id']}", normal_style))
            
            story.append(Spacer(1, 6))
    
    # Build PDF
    doc.build(story)
    buffer.seek(0)
    return buffer.getvalue()
