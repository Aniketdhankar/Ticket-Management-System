import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import knowledgeBaseService from '../services/knowledgeBaseService';
import categoryService from '../services/categoryService';
import './KnowledgeBaseList.css';

const KnowledgeBaseList = () => {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCat, setSelectedCat] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const cats = await categoryService.getActiveCategories();
      setCategories(cats);

      const arts = await knowledgeBaseService.getActiveArticles();
      setArticles(arts);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async (id) => {
    if (window.confirm('Delete this article?')) {
      try {
        await knowledgeBaseService.deleteArticle(id);
        fetchData();
      } catch (err) {
        alert('Failed to delete: ' + err.message);
      }
    }
  };

  const displayed = selectedCat
    ? articles.filter(a => a.category && a.category.categoryId === selectedCat)
    : articles;

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="knowledge-list-container">
      <div className="header">
        <h1>Knowledge Base Articles</h1>
        <button className="btn btn-primary" onClick={() => navigate('/admin/knowledge/new')}>
          + Create Article
        </button>
      </div>

      <div className="filter-section">
        <label>Filter by Category:</label>
        <select value={selectedCat || ''} onChange={(e) => setSelectedCat(e.target.value ? parseInt(e.target.value) : null)}>
          <option value="">All Categories</option>
          {categories.map(c => (
            <option key={c.categoryId} value={c.categoryId}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="table-container">
        <table className="knowledge-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Summary</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {displayed.length === 0 ? (
              <tr><td colSpan="5" className="no-data">No articles found</td></tr>
            ) : (
              displayed.map(art => (
                <tr key={art.articleId}>
                  <td><strong>{art.title}</strong></td>
                  <td>{art.category?.name || 'N/A'}</td>
                  <td>{art.summary ? art.summary.substring(0, 50) + '...' : 'N/A'}</td>
                  <td><span className={`status-badge ${art.isActive ? 'active' : 'inactive'}`}>{art.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td className="actions">
                    <button className="btn btn-sm btn-warning" onClick={() => navigate(`/admin/knowledge/edit/${art.articleId}`)}>Edit</button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(art.articleId)}>Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default KnowledgeBaseList;
