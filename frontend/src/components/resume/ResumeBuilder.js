import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import axios from 'axios';
import toast from 'react-hot-toast';
import { 
  Save, 
  Plus, 
  Trash2, 
  User, 
  GraduationCap, 
  Briefcase, 
  Code, 
  Award,
  FolderOpen
} from 'lucide-react';

const ResumeBuilder = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const {
    register,
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues: {
      title: '',
      personal_info: {
        full_name: '',
        email: '',
        phone: '',
        address: '',
        linkedin: '',
        github: '',
        website: '',
        summary: ''
      },
      education: [{ institution: '', degree: '', field_of_study: '', start_date: '', end_date: '', gpa: '', description: '' }],
      experience: [{ company: '', position: '', location: '', start_date: '', end_date: '', description: '', achievements: [''] }],
      projects: [{ name: '', description: '', technologies: [''], start_date: '', end_date: '', url: '', github: '' }],
      skills: [{ category: '', skills: [''] }],
      certificates: [{ name: '', issuer: '', date: '', expiry_date: '', credential_id: '', url: '' }]
    }
  });

  const {
    fields: educationFields,
    append: appendEducation,
    remove: removeEducation
  } = useFieldArray({ control, name: 'education' });

  const {
    fields: experienceFields,
    append: appendExperience,
    remove: removeExperience
  } = useFieldArray({ control, name: 'experience' });

  const {
    fields: projectFields,
    append: appendProject,
    remove: removeProject
  } = useFieldArray({ control, name: 'projects' });

  const {
    fields: skillFields,
    append: appendSkill,
    remove: removeSkill
  } = useFieldArray({ control, name: 'skills' });

  const {
    fields: certificateFields,
    append: appendCertificate,
    remove: removeCertificate
  } = useFieldArray({ control, name: 'certificates' });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      // Clean up data - remove empty items
      const cleanData = {
        ...data,
        education: data.education.filter(edu => edu.institution && edu.degree),
        experience: data.experience.filter(exp => exp.company && exp.position).map(exp => ({
          ...exp,
          achievements: exp.achievements.filter(ach => ach.trim())
        })),
        projects: data.projects.filter(proj => proj.name && proj.description).map(proj => ({
          ...proj,
          technologies: proj.technologies.filter(tech => tech.trim())
        })),
        skills: data.skills.filter(skill => skill.category && skill.skills.some(s => s.trim())).map(skill => ({
          ...skill,
          skills: skill.skills.filter(s => s.trim())
        })),
        certificates: data.certificates.filter(cert => cert.name && cert.issuer)
      };

      const response = await axios.post('/resume/', cleanData);
      toast.success('Resume created successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Failed to create resume');
      console.error('Error creating resume:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const addAchievement = (experienceIndex) => {
    const achievements = document.getElementsByName(`experience.${experienceIndex}.achievements`);
    const lastInput = achievements[achievements.length - 1];
    if (lastInput) {
      const container = lastInput.parentElement.parentElement;
      const newInput = document.createElement('div');
      newInput.className = 'flex items-center space-x-2';
      newInput.innerHTML = `
        <input type="text" name="experience.${experienceIndex}.achievements" class="input flex-1" placeholder="Achievement" />
        <button type="button" class="btn bg-red-100 text-red-600 hover:bg-red-200 p-2">
          <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      `;
      container.appendChild(newInput);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Create New Resume</h1>
        <p className="mt-2 text-gray-600">
          Fill out the sections below to create your professional resume.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Resume Title */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title flex items-center">
              <User className="h-6 w-6 mr-2 text-primary-600" />
              Resume Title
            </h2>
          </div>
          <div className="card-content">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Resume Title/Version Name
              </label>
              <input
                {...register('title', { required: 'Resume title is required' })}
                type="text"
                className="input"
                placeholder="e.g., Software Engineer Resume 2024"
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title flex items-center">
              <User className="h-6 w-6 mr-2 text-primary-600" />
              Personal Information
            </h2>
          </div>
          <div className="card-content">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  {...register('personal_info.full_name', { required: 'Full name is required' })}
                  type="text"
                  className="input"
                  placeholder="John Doe"
                />
                {errors.personal_info?.full_name && (
                  <p className="mt-1 text-sm text-red-600">{errors.personal_info.full_name.message}</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  {...register('personal_info.email', { 
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' }
                  })}
                  type="email"
                  className="input"
                  placeholder="john@example.com"
                />
                {errors.personal_info?.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.personal_info.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone
                </label>
                <input
                  {...register('personal_info.phone')}
                  type="tel"
                  className="input"
                  placeholder="+1 (555) 123-4567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address
                </label>
                <input
                  {...register('personal_info.address')}
                  type="text"
                  className="input"
                  placeholder="City, State, Country"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  LinkedIn
                </label>
                <input
                  {...register('personal_info.linkedin')}
                  type="url"
                  className="input"
                  placeholder="https://linkedin.com/in/johndoe"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  GitHub
                </label>
                <input
                  {...register('personal_info.github')}
                  type="url"
                  className="input"
                  placeholder="https://github.com/johndoe"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Website
                </label>
                <input
                  {...register('personal_info.website')}
                  type="url"
                  className="input"
                  placeholder="https://johndoe.com"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Professional Summary
                </label>
                <textarea
                  {...register('personal_info.summary')}
                  className="textarea"
                  rows={4}
                  placeholder="Brief summary of your professional background and key skills..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Education */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <h2 className="card-title flex items-center">
                <GraduationCap className="h-6 w-6 mr-2 text-primary-600" />
                Education
              </h2>
              <button
                type="button"
                onClick={() => appendEducation({ 
                  institution: '', degree: '', field_of_study: '', 
                  start_date: '', end_date: '', gpa: '', description: '' 
                })}
                className="btn btn-secondary"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Education
              </button>
            </div>
          </div>
          <div className="card-content">
            <div className="space-y-6">
              {educationFields.map((field, index) => (
                <div key={field.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium">Education {index + 1}</h3>
                    {educationFields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeEducation(index)}
                        className="btn bg-red-100 text-red-600 hover:bg-red-200 p-2"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Institution *
                      </label>
                      <input
                        {...register(`education.${index}.institution`, { required: 'Institution is required' })}
                        type="text"
                        className="input"
                        placeholder="University of Example"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Degree *
                      </label>
                      <input
                        {...register(`education.${index}.degree`, { required: 'Degree is required' })}
                        type="text"
                        className="input"
                        placeholder="Bachelor of Science"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Field of Study
                      </label>
                      <input
                        {...register(`education.${index}.field_of_study`)}
                        type="text"
                        className="input"
                        placeholder="Computer Science"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        GPA
                      </label>
                      <input
                        {...register(`education.${index}.gpa`)}
                        type="text"
                        className="input"
                        placeholder="3.8/4.0"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Start Date
                      </label>
                      <input
                        {...register(`education.${index}.start_date`)}
                        type="month"
                        className="input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        End Date
                      </label>
                      <input
                        {...register(`education.${index}.end_date`)}
                        type="month"
                        className="input"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <textarea
                        {...register(`education.${index}.description`)}
                        className="textarea"
                        rows={3}
                        placeholder="Relevant coursework, achievements, etc..."
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Experience */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <h2 className="card-title flex items-center">
                <Briefcase className="h-6 w-6 mr-2 text-primary-600" />
                Work Experience
              </h2>
              <button
                type="button"
                onClick={() => appendExperience({ 
                  company: '', position: '', location: '', 
                  start_date: '', end_date: '', description: '', achievements: [''] 
                })}
                className="btn btn-secondary"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Experience
              </button>
            </div>
          </div>
          <div className="card-content">
            <div className="space-y-6">
              {experienceFields.map((field, index) => (
                <div key={field.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium">Experience {index + 1}</h3>
                    {experienceFields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeExperience(index)}
                        className="btn bg-red-100 text-red-600 hover:bg-red-200 p-2"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Company *
                      </label>
                      <input
                        {...register(`experience.${index}.company`, { required: 'Company is required' })}
                        type="text"
                        className="input"
                        placeholder="Tech Company Inc."
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Position *
                      </label>
                      <input
                        {...register(`experience.${index}.position`, { required: 'Position is required' })}
                        type="text"
                        className="input"
                        placeholder="Software Engineer"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Location
                      </label>
                      <input
                        {...register(`experience.${index}.location`)}
                        type="text"
                        className="input"
                        placeholder="New York, NY"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Start Date
                        </label>
                        <input
                          {...register(`experience.${index}.start_date`)}
                          type="month"
                          className="input"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          End Date
                        </label>
                        <input
                          {...register(`experience.${index}.end_date`)}
                          type="month"
                          className="input"
                          placeholder="Leave empty if current"
                        />
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Job Description
                      </label>
                      <textarea
                        {...register(`experience.${index}.description`)}
                        className="textarea"
                        rows={3}
                        placeholder="Describe your role and responsibilities..."
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Key Achievements
                      </label>
                      <div className="space-y-2">
                        <input
                          {...register(`experience.${index}.achievements.0`)}
                          type="text"
                          className="input"
                          placeholder="Key achievement or accomplishment"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Projects */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <h2 className="card-title flex items-center">
                <FolderOpen className="h-6 w-6 mr-2 text-primary-600" />
                Projects
              </h2>
              <button
                type="button"
                onClick={() => appendProject({ 
                  name: '', description: '', technologies: [''], 
                  start_date: '', end_date: '', url: '', github: '' 
                })}
                className="btn btn-secondary"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Project
              </button>
            </div>
          </div>
          <div className="card-content">
            <div className="space-y-6">
              {projectFields.map((field, index) => (
                <div key={field.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium">Project {index + 1}</h3>
                    {projectFields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeProject(index)}
                        className="btn bg-red-100 text-red-600 hover:bg-red-200 p-2"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Project Name *
                      </label>
                      <input
                        {...register(`projects.${index}.name`, { required: 'Project name is required' })}
                        type="text"
                        className="input"
                        placeholder="E-commerce Website"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Technologies Used
                      </label>
                      <input
                        {...register(`projects.${index}.technologies.0`)}
                        type="text"
                        className="input"
                        placeholder="React, Node.js, MongoDB"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Project URL
                      </label>
                      <input
                        {...register(`projects.${index}.url`)}
                        type="url"
                        className="input"
                        placeholder="https://project-demo.com"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        GitHub Repository
                      </label>
                      <input
                        {...register(`projects.${index}.github`)}
                        type="url"
                        className="input"
                        placeholder="https://github.com/user/project"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Project Description *
                      </label>
                      <textarea
                        {...register(`projects.${index}.description`, { required: 'Project description is required' })}
                        className="textarea"
                        rows={3}
                        placeholder="Describe the project, your role, and key features..."
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Skills */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <h2 className="card-title flex items-center">
                <Code className="h-6 w-6 mr-2 text-primary-600" />
                Skills
              </h2>
              <button
                type="button"
                onClick={() => appendSkill({ category: '', skills: [''] })}
                className="btn btn-secondary"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Skill Category
              </button>
            </div>
          </div>
          <div className="card-content">
            <div className="space-y-6">
              {skillFields.map((field, index) => (
                <div key={field.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium">Skill Category {index + 1}</h3>
                    {skillFields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSkill(index)}
                        className="btn bg-red-100 text-red-600 hover:bg-red-200 p-2"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category *
                      </label>
                      <input
                        {...register(`skills.${index}.category`, { required: 'Category is required' })}
                        type="text"
                        className="input"
                        placeholder="Programming Languages"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Skills (comma-separated) *
                      </label>
                      <input
                        {...register(`skills.${index}.skills.0`, { required: 'Skills are required' })}
                        type="text"
                        className="input"
                        placeholder="JavaScript, Python, Java, React"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Certificates */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <h2 className="card-title flex items-center">
                <Award className="h-6 w-6 mr-2 text-primary-600" />
                Certifications
              </h2>
              <button
                type="button"
                onClick={() => appendCertificate({ 
                  name: '', issuer: '', date: '', expiry_date: '', credential_id: '', url: '' 
                })}
                className="btn btn-secondary"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Certificate
              </button>
            </div>
          </div>
          <div className="card-content">
            <div className="space-y-6">
              {certificateFields.map((field, index) => (
                <div key={field.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium">Certificate {index + 1}</h3>
                    {certificateFields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCertificate(index)}
                        className="btn bg-red-100 text-red-600 hover:bg-red-200 p-2"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Certificate Name *
                      </label>
                      <input
                        {...register(`certificates.${index}.name`, { required: 'Certificate name is required' })}
                        type="text"
                        className="input"
                        placeholder="AWS Certified Solutions Architect"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Issuing Organization *
                      </label>
                      <input
                        {...register(`certificates.${index}.issuer`, { required: 'Issuer is required' })}
                        type="text"
                        className="input"
                        placeholder="Amazon Web Services"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Issue Date
                      </label>
                      <input
                        {...register(`certificates.${index}.date`)}
                        type="month"
                        className="input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Expiry Date
                      </label>
                      <input
                        {...register(`certificates.${index}.expiry_date`)}
                        type="month"
                        className="input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Credential ID
                      </label>
                      <input
                        {...register(`certificates.${index}.credential_id`)}
                        type="text"
                        className="input"
                        placeholder="123-456-789"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Verification URL
                      </label>
                      <input
                        {...register(`certificates.${index}.url`)}
                        type="url"
                        className="input"
                        placeholder="https://verify-certificate.com"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="btn btn-outline"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Creating...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Create Resume
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ResumeBuilder;
