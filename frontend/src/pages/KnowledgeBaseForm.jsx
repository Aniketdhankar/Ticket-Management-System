import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import knowledgeBaseService from '../services/knowledgeBaseService';
import categoryService from '../services/categoryService';
import './KnowledgeBaseForm.css';

const KnowledgeBaseForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    category: null,
    title: '',
    summary: '',
    problemStatement: '',
    resolutionSteps: [],
    faqs: [],
    keywords: '',
    isActive: true
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCategories();
    if (id) loadArticle();
  }, [id]);

  const loadCategories = async () => {
    try {
      const data = await categoryService.getActiveCategories();
      setCategories(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const loadArticle = async () => {
    try {
      const data = await knowledgeBaseService.getArticleById(id);
      setFormData({
        ...data,
        category: data.category,
        resolutionSteps: typeof data.resolutionSteps === 'string' ? JSON.parse(data.resolutionSteps || '[]') : data.resolutionSteps || [],
        faqs: typeof data.faqs === 'string' ? JSON.parse(data.faqs || '[]') : data.faqs || []
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleCategoryChange = (e) => {
    const catId = e.target.value ? parseInt(e.target.value) : null;
    const cat = categories.find(c => c.categoryId === catId);
    setFormData(prev => ({ ...prev, category: cat }));
  };

  const handleAddResolutionStep = () => {
    setFormData(prev => ({
      ...prev,
      resolutionSteps: [...prev.resolutionSteps, { step: prev.resolutionSteps.length + 1, text: '' }]
    }));
  };

  const handleResolutionStepChange = (idx, text) => {
    setFormData(prev => ({
      ...prev,
      resolutionSteps: prev.resolutionSteps.map((s, i) => i === idx ? { ...s, text } : s)
    }));
  };

  const handleRemoveResolutionStep = (idx) => {
    setFormData(prev => ({
      ...prev,
      resolutionSteps: prev.resolutionSteps.filter((_, i) => i !== idx)
    }));
  };

  const handleAddFAQ = () => {
    setFormData(prev => ({
      ...prev,
      faqs: [...prev.faqs, { question: '', answer: '' }]
    }));
  };

  const handleFAQChange = (idx, field, value) => {
    setFormData(prev => ({
      ...prev,
      faqs: prev.faqs.map((f, i) => i === idx ? { ...f, [field]: value } : f)
    }));
  };

  const handleRemoveFAQ = (idx) => {
    setFormData(prev => ({
      ...prev,
      faqs: prev.faqs.filter((_, i) => i !== idx)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.category) {
      setError('Please select a category');
      return;
    }

    try {
      setLoading(true);
      const data = {
        ...formData,
        category: { categoryId: formData.category.categoryId },
        resolutionSteps: JSON.stringify(formData.resolutionSteps),
        faqs: JSON.stringify(formData.faqs)
      };

      if (id) {
        await knowledgeBaseService.updateArticle(id, data);
      } else {
        await knowledgeBaseService.createArticle(data);
      }
      navigate('/admin/knowledge');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="knowledge-form-container">
      <div className="form-header">
        <h1>{id ? 'Edit Article' : 'Create Article'}</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form className="knowledge-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="category">Category *</label>
          <select
            id="category"
            value={formData.category?.categoryId || ''}
            onChange={handleCategoryChange}
            required
          >
            <option value="">Select Category</option>
            {categories.map(c => (
              <option key={c.categoryId} value={c.categoryId}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="title">Article Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g., How to connect to VPN"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="summary">Summary</label>
          <textarea
            id="summary"
            name="summary"
            value={formData.summary}
            onChange={handleChange}
            placeholder="Brief overview"
            rows="2"
          />
        </div>

        <div className="form-group">
          <label htmlFor="problemStatement">Problem Statement</label>
          <textarea
            id="problemStatement"
            name="problemStatement"
            value={formData.problemStatement}
            onChange={handleChange}
            placeholder="What is the user's problem?"
            rows="2"
          />
        </div>

        <div className="form-section">
          <h3>📋 Resolution Steps</h3>
          <div className="steps-list">
            {formData.resolutionSteps.map((step, idx) => (
              <div key={idx} className="step-input">
                <input
                  type="text"
                  placeholder={`Step ${idx + 1}`}
                  value={step.text}
                  onChange={(e) => handleResolutionStepChange(idx, e.target.value)}
                />
                <button type="button" className="btn btn-sm btn-danger" onClick={() => handleRemoveResolutionStep(idx)}>Remove</button>
              </div>
            ))}
          </div>
          <button type="button" className="btn btn-outline" onClick={handleAddResolutionStep}>+ Add Step</button>
        </div>

        <div className="form-section">
          <h3>❓ FAQs</h3>
          <div className="faqs-list">
            {formData.faqs.map((faq, idx) => (
              <div key={idx} className="faq-input">
                <input
                  type="text"
                  placeholder="Question"
                  value={faq.question}
                  onChange={(e) => handleFAQChange(idx, 'question', e.target.value)}
                />
                <textarea
                  placeholder="Answer"
                  value={faq.answer}
                  onChange={(e) => handleFAQChange(idx, 'answer', e.target.value)}
                  rows="2"
                />
                <button type="button" className="btn btn-sm btn-danger" onClick={() => handleRemoveFAQ(idx)}>Remove FAQ</button>
              </div>
            ))}
          </div>
          <button type="button" className="btn btn-outline" onClick={handleAddFAQ}>+ Add FAQ</button>
        </div>

        <div className="form-group">
          <label htmlFor="keywords">Keywords (comma-separated)</label>
          <input
            type="text"
            id="keywords"
            name="keywords"
            value={formData.keywords}
            onChange={handleChange}
            placeholder="vpn, connection, login"
          />
        </div>

        <div className="form-group form-checkbox">
          <input
            type="checkbox"
            id="isActive"
            name="isActive"
            checked={formData.isActive}
            onChange={handleChange}
          />
          <label htmlFor="isActive">Active</label>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : (id ? 'Update Article' : 'Create Article')}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/admin/knowledge')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default KnowledgeBaseForm;
