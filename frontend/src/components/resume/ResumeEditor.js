import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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

const ResumeEditor = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm();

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

  useEffect(() => {
    fetchResume();
  }, [id]);

  const fetchResume = async () => {
    try {
      const response = await axios.get(`/resume/${id}`);
      const resumeData = response.data;
      
      // Format data for form
      const formData = {
        title: resumeData.title,
        personal_info: resumeData.personal_info,
        education: resumeData.education.length > 0 ? resumeData.education : [{ 
          institution: '', degree: '', field_of_study: '', 
          start_date: '', end_date: '', gpa: '', description: '' 
        }],
        experience: resumeData.experience.length > 0 ? resumeData.experience.map(exp => ({
          ...exp,
          achievements: exp.achievements && exp.achievements.length > 0 ? exp.achievements : ['']
        })) : [{ 
          company: '', position: '', location: '', 
          start_date: '', end_date: '', description: '', achievements: [''] 
        }],
        projects: resumeData.projects.length > 0 ? resumeData.projects.map(proj => ({
          ...proj,
          technologies: proj.technologies && proj.technologies.length > 0 ? proj.technologies : ['']
        })) : [{ 
          name: '', description: '', technologies: [''], 
          start_date: '', end_date: '', url: '', github: '' 
        }],
        skills: resumeData.skills.length > 0 ? resumeData.skills.map(skill => ({
          ...skill,
          skills: skill.skills && skill.skills.length > 0 ? skill.skills : ['']
        })) : [{ category: '', skills: [''] }],
        certificates: resumeData.certificates.length > 0 ? resumeData.certificates : [{ 
          name: '', issuer: '', date: '', expiry_date: '', credential_id: '', url: '' 
        }]
      };
      
      reset(formData);
    } catch (error) {
      toast.error('Failed to load resume');
      console.error('Error fetching resume:', error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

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
          technologies: Array.isArray(proj.technologies) 
            ? proj.technologies.filter(tech => tech.trim())
            : typeof proj.technologies === 'string' 
              ? proj.technologies.split(',').map(t => t.trim()).filter(t => t)
              : []
        })),
        skills: data.skills.filter(skill => skill.category && skill.skills.some(s => s.trim())).map(skill => ({
          ...skill,
          skills: Array.isArray(skill.skills) 
            ? skill.skills.filter(s => s.trim())
            : typeof skill.skills === 'string' 
              ? skill.skills.split(',').map(s => s.trim()).filter(s => s)
              : []
        })),
        certificates: data.certificates.filter(cert => cert.name && cert.issuer)
      };

      await axios.put(`/resume/${id}`, cleanData);
      toast.success('Resume updated successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Failed to update resume');
      console.error('Error updating resume:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Edit Resume</h1>
        <p className="mt-2 text-gray-600">
          Update your resume information in the sections below.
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

        {/* Education - Same structure as ResumeBuilder */}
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
                        {...register(`education.${index}.institution`)}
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
                        {...register(`education.${index}.degree`)}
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
                Updating...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Update Resume
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ResumeEditor;
