import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';

const ViewPlan = () => {
  const { id } = useParams();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchPlan = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/plans/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (response.ok) {
          setPlan(data);
        } else {
          setError(data.error || 'Plano não encontrado.');
        }
      } catch (err) {
        setError('Erro ao carregar o plano.');
      } finally {
        setLoading(false);
      }
    };

    fetchPlan();
  }, [id, navigate]);

  const formatDate = (dateString) => {
    if (!dateString) return 'Data não disponível';
    try {
      const options = { day: '2-digit', month: '2-digit', year: 'numeric' };
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? 'Data inválida' : date.toLocaleDateString('pt-BR', options);
    } catch (e) {
      return 'Erro na data';
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Tem certeza que deseja excluir permanentemente este plano de estudos?')) return;
    
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`http://localhost:5000/api/plans/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        // Mostrar feedback de sucesso
        const toast = document.getElementById('delete-success-view');
        if (toast) {
          toast.style.display = 'flex';
          setTimeout(() => { 
            toast.style.display = 'none';
            navigate('/dashboard');
          }, 1500);
        } else {
          navigate('/dashboard');
        }
      } else {
        alert('Erro ao excluir o plano.');
      }
    } catch (err) {
      console.error('Error deleting plan:', err);
      alert('Erro ao conectar com o servidor.');
    }
  };

  const renderContent = (content) => {
    if (!content) return null;

    try {
      // Try parsing as JSON (n8n structured output)
      let data = JSON.parse(content);
      
      // Navigate to the 'subjects' array wherever it is
      // Support for:
      // 1. { output: { subjects: [...] } }
      // 2. [ { output: { subjects: [...] } } ]
      // 3. [ { subjects: [...] } ]
      // 4. { subjects: [...] }
      
      if (Array.isArray(data) && data.length > 0) {
        data = data[0];
      }
      
      if (data.output && Array.isArray(data.output.subjects)) {
        data = data.output;
      }

      if (data.subjects && Array.isArray(data.subjects)) {
        return data.subjects.map((item, idx) => (
          <section key={idx} className="plan-section-card" style={{ 
            background: 'rgba(255, 255, 255, 0.03)', 
            padding: '2.5rem', 
            borderRadius: '24px', 
            border: '1px solid var(--glass-border)',
            marginBottom: '2.5rem',
            animation: `fadeInUp 0.6s ease-out ${idx * 0.1}s both`
          }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <h2 style={{ fontSize: '1.8rem', color: 'var(--primary)', margin: 0 }}>
                {item.topic || item.Tema}
              </h2>
              <span style={{ background: 'var(--primary)', color: 'var(--dark)', padding: '0.4rem 1rem', borderRadius: '50px', fontSize: '0.9rem', fontWeight: 700 }}>
                {item.interval || `Módulo ${idx + 1}`}
              </span>
            </header>
            
            <div style={{ color: '#cbd5e1', fontSize: '1.1rem', lineHeight: '1.8', marginBottom: '2rem' }}>
              {item.description || item.Descrição}
            </div>

            {(item.tip || item.Dica) && (
              <div style={{ background: 'rgba(56, 189, 248, 0.1)', padding: '1.5rem', borderRadius: '15px', borderLeft: '4px solid var(--primary)' }}>
                <strong style={{ color: 'var(--primary)', display: 'block', marginBottom: '0.5rem' }}>💡 Dica do Especialista:</strong>
                <p style={{ margin: 0, fontStyle: 'italic', fontSize: '1rem' }}>{item.tip || item.Dica}</p>
              </div>
            )}
          </section>
        ));
      }
    } catch (e) {
      // If it's not JSON, it's the old Markdown/String format
      const sections = content.split('##').filter(s => s.trim());
      return sections.map((section, idx) => {
        const lines = section.trim().split('\n');
        if (lines.length === 0) return null;
        
        const title = lines[0].replace(/###|##|#/g, '').trim();
        const body = lines.slice(1).join('\n').trim();
        
        if (!title && !body) return null;

        return (
          <section key={idx} className="plan-section-card" style={{ 
            background: 'rgba(255, 255, 255, 0.03)', 
            padding: '2.5rem', 
            borderRadius: '24px', 
            border: '1px solid var(--glass-border)',
            marginBottom: '2.5rem'
          }}>
            {title && (
              <h2 style={{ fontSize: '1.8rem', color: 'var(--primary)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                {title}
              </h2>
            )}
            {body && (
              <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.8', color: '#cbd5e1', fontSize: '1.1rem' }}>
                {body}
              </div>
            )}
          </section>
        );
      });
    }
    return null;
  };


  if (loading) {
    return (
      <div className="auth-container" style={{ background: 'var(--dark)' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="auth-container" style={{ background: 'var(--dark)' }}>
        <div className="auth-card">
          <h2 style={{ color: '#f87171' }}>Erro</h2>
          <p style={{ margin: '1rem 0 2rem' }}>{error || 'Não foi possível carregar o plano.'}</p>
          <Link to="/dashboard" className="btn btn-primary" style={{ display: 'block' }}>
            Voltar ao Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="view-plan-page page-enter" style={{ minHeight: '100vh', background: 'var(--dark)', color: 'var(--light)' }}>
      {/* Success feedback (simple toast) */}
      <div id="delete-success-view" className="toast-container" style={{ display: 'none' }}>
        <div className="toast toast-success">
          <span>✅</span> Plano excluído com sucesso!
        </div>
      </div>
      <nav style={{ padding: '1.5rem 0', borderBottom: '1px solid var(--glass-border)', background: 'rgba(10, 10, 15, 0.8)', backdropFilter: 'blur(10px)', position: 'sticky', top: 0, zIndex: 100 }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="logo" onClick={() => navigate('/dashboard')} style={{ cursor: 'pointer', fontSize: '1.5rem', fontWeight: 800 }}>EduAI</div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn" onClick={() => navigate('/dashboard')} style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--light)' }}>
              ← Meus Planos
            </button>
            <button className="btn" onClick={handleDelete} style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
              Excluir Plano
            </button>
          </div>
        </div>
      </nav>

      <main className="container" style={{ padding: '5rem 1rem' }}>
        <header style={{ textAlign: 'center', marginBottom: '5rem' }}>
          <span style={{ color: 'var(--primary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.9rem' }}>
            Seu Roteiro Personalizado
          </span>
          <h1 style={{ fontSize: '4rem', fontWeight: 800, margin: '1.5rem 0', background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {plan.title.replace('# Plano de Estudo:', '').trim()}
          </h1>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem', color: 'var(--gray)', fontSize: '1.2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>⏱️</span> <strong>{plan.duration}</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>📅</span> {formatDate(plan.created_at)}
            </div>
          </div>
        </header>

        <div className="plan-full-content" style={{ maxWidth: '900px', margin: '0 auto' }}>
          {renderContent(plan.content)}
        </div>

        <footer style={{ marginTop: '6rem', textAlign: 'center', padding: '4rem 0', borderTop: '1px solid var(--glass-border)' }}>
          <p style={{ color: 'var(--gray)', marginBottom: '2rem' }}>Deseja salvar este plano?</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem' }}>
            <button className="btn btn-primary" onClick={() => window.print()} style={{ padding: '1.2rem 3rem', fontSize: '1.1rem' }}>
              🖨️ Imprimir ou Salvar PDF
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default ViewPlan;
