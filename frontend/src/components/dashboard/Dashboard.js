import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { 
  Plus, 
  FileText, 
  Edit, 
  Download, 
  Trash2, 
  Calendar,
  User
} from 'lucide-react';

const Dashboard = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ open: false, resumeId: null, title: '' });

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const response = await axios.get('/resume/');
      setResumes(response.data);
    } catch (error) {
      toast.error('Failed to fetch resumes');
      console.error('Error fetching resumes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (resumeId, title) => {
    try {
      const response = await axios.get(`/resume/${resumeId}/pdf`, {
        responseType: 'blob'
      });
      
      // Create blob link to download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${title.replace(' ', '_')}_resume.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success('Resume downloaded successfully');
    } catch (error) {
      toast.error('Failed to download resume');
      console.error('Download error:', error);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`/resume/${deleteModal.resumeId}`);
      setResumes(resumes.filter(resume => resume.id !== deleteModal.resumeId));
      setDeleteModal({ open: false, resumeId: null, title: '' });
      toast.success('Resume deleted successfully');
    } catch (error) {
      toast.error('Failed to delete resume');
      console.error('Delete error:', error);
    }
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">Resume Dashboard</h1>
          <p className="mt-2 text-sm text-gray-700">
            Manage your resume versions and download them as PDF files.
          </p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          <Link
            to="/resume/new"
            className="btn btn-primary"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Resume
          </Link>
        </div>
      </div>

      {/* Resume Grid */}
      {resumes.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No resumes</h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by creating your first resume.
          </p>
          <div className="mt-6">
            <Link
              to="/resume/new"
              className="btn btn-primary"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Resume
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {resumes.map((resume) => (
            <div key={resume.id} className="card">
              <div className="card-header">
                <div className="flex items-center justify-between">
                  <FileText className="h-6 w-6 text-primary-600" />
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleDownload(resume.id, resume.title)}
                      className="p-1 text-gray-400 hover:text-gray-600"
                      title="Download PDF"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    <Link
                      to={`/resume/${resume.id}/edit`}
                      className="p-1 text-gray-400 hover:text-gray-600"
                      title="Edit Resume"
                    >
                      <Edit className="h-4 w-4" />
                    </Link>
                    <button
                      onClick={() => setDeleteModal({ 
                        open: true, 
                        resumeId: resume.id, 
                        title: resume.title 
                      })}
                      className="p-1 text-gray-400 hover:text-red-600"
                      title="Delete Resume"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <h3 className="mt-3 text-lg font-medium text-gray-900">
                  {resume.title}
                </h3>
              </div>
              <div className="card-content">
                <div className="space-y-2">
                  <div className="flex items-center text-sm text-gray-500">
                    <User className="h-4 w-4 mr-2" />
                    {resume.personal_info.full_name}
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="h-4 w-4 mr-2" />
                    Updated {formatDate(resume.updated_at)}
                  </div>
                </div>
                <div className="mt-4 flex space-x-2">
                  <Link
                    to={`/resume/${resume.id}/edit`}
                    className="btn btn-outline flex-1 text-center"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDownload(resume.id, resume.title)}
                    className="btn btn-primary flex-1"
                  >
                    Download
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.open && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                <Trash2 className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mt-4">
                Delete Resume
              </h3>
              <div className="mt-2 px-7 py-3">
                <p className="text-sm text-gray-500">
                  Are you sure you want to delete "{deleteModal.title}"? This action cannot be undone.
                </p>
              </div>
              <div className="flex justify-center space-x-4 px-4 py-3">
                <button
                  onClick={() => setDeleteModal({ open: false, resumeId: null, title: '' })}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="btn bg-red-600 text-white hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
