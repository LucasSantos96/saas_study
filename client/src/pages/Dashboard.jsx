import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [plans, setPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (!storedUser || !token) {
      navigate('/login');
    } else {
      setUser(JSON.parse(storedUser));
      fetchPlans(token);
    }
  }, [navigate]);

  const fetchPlans = async (token) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/plans`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        setPlans(data);
      }
    } catch (err) {
      console.error('Error fetching plans:', err);
    }
  };


  const handleDeletePlan = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este plano?')) return;
    const token = localStorage.getItem('token');

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/plans/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        setPlans(plans.filter(p => p.id !== id));
        if (selectedPlan?.id === id) setSelectedPlan(null);
        
        // Mostrar feedback de sucesso
        const toast = document.getElementById('delete-success');
        if (toast) {
          toast.style.display = 'flex';
          setTimeout(() => { toast.style.display = 'none'; }, 3000);
        }
      }
    } catch (err) {
      console.error('Error deleting plan:', err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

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

  if (!user) return null;

  return (
    <div className="dashboard-page page-enter" style={{ minHeight: '100vh', background: 'var(--dark)' }}>
      {/* Toast Notification */}
      {error && (
        <div className="toast-container">
          <div className="toast toast-error">
            <span>❌</span> {error}
          </div>
        </div>
      )}
      
      {/* Success feedback (simple toast) */}
      {plans.length > 0 && !error && (
        <div id="delete-success" className="toast-container" style={{ display: 'none' }}>
          <div className="toast toast-success">
            <span>✅</span> Plano excluído com sucesso!
          </div>
        </div>
      )}
      <nav>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <div className="logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>EduAI</div>
          <div className="nav-links" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <span style={{ fontWeight: 600 }}>{user.name}</span>
            <button className="btn" onClick={handleLogout} style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--light)', padding: '0.5rem 1rem' }}>Sair</button>
          </div>
        </div>
      </nav>

      <main className="container" style={{ padding: '3rem 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
          <h2>Meus Planos de Estudo</h2>
          <button className="btn btn-primary" onClick={() => navigate('/create-plan')}>+ Novo Plano</button>
        </div>

        <div className="welcome-section" style={{ marginBottom: '3rem' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Olá, {user.name.split(' ')[0]}!</h1>
          <p style={{ color: 'var(--gray)', fontSize: '1.2rem' }}>Pronto para aprender algo novo?</p>
        </div>

        <div style={{ marginBottom: '4rem' }}>
          <button 
            className="btn btn-primary" 
            onClick={() => navigate('/create-plan')}
            style={{ padding: '1.2rem 2.5rem', fontSize: '1.1rem', borderRadius: '15px' }}
          >
            + Criar novo plano de estudos
          </button>
        </div>

        <h2 style={{ marginBottom: '2rem' }}>Seus Planos de Estudo</h2>

        {plans.length === 0 ? (
          <div className="empty-state" style={{ textAlign: 'center', padding: '5rem', background: 'var(--glass)', borderRadius: '20px', border: '1px solid var(--glass-border)' }}>
            <p style={{ color: 'var(--gray)', fontSize: '1.1rem', marginBottom: '2rem' }}>
              Você ainda não tem nenhum plano. Que tal criar o primeiro?
            </p>
            <button className="btn btn-primary" onClick={() => navigate('/create-plan')}>Criar Meu Primeiro Plano</button>
          </div>
        ) : (
          <div className="plans-grid-layout" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
            {plans.map(plan => (
              <div 
                key={plan.id} 
                className="plan-card"
                style={{ 
                  padding: '2rem', 
                  background: 'var(--glass)', 
                  borderRadius: '20px', 
                  border: '1px solid var(--glass-border)',
                  transition: 'all 0.3s ease',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem'
                }}
              >
                <div>
                  <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem', color: 'var(--light)' }}>{plan.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--gray)' }}>Duração: {plan.duration}</p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--gray)', marginTop: '0.5rem' }}>Criado em: {formatDate(plan.created_at)}</p>
                </div>
                
                <div style={{ marginTop: 'auto', display: 'flex', gap: '1rem' }}>
                  <button 
                    className="btn" 
                    onClick={() => navigate(`/view-plan/${plan.id}`)}
                    style={{ flex: 1, background: 'rgba(255,255,255,0.05)', color: 'var(--light)', fontSize: '0.9rem' }}
                  >
                    Ver Plano
                  </button>
                  <button 
                    className="btn" 
                    onClick={() => handleDeletePlan(plan.id)}
                    style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#f87171', fontSize: '0.9rem', padding: '0.5rem' }}
                  >
                    Excluir
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Full Plan Modal/Overlay */}
      {selectedPlan && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '2rem' }}>
          <div className="plan-detail-modal" style={{ background: 'var(--dark)', padding: '3rem', borderRadius: '30px', border: '1px solid var(--glass-border)', maxWidth: '800px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
              <div>
                <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{selectedPlan.title}</h2>
                <p style={{ color: 'var(--gray)' }}>Plano de {selectedPlan.duration} • Criado em {formatDate(selectedPlan.created_at)}</p>
              </div>
              <button className="btn" onClick={() => setSelectedPlan(null)} style={{ background: 'rgba(255,255,255,0.05)', fontSize: '1.5rem', padding: '0.2rem 0.8rem' }}>&times;</button>
            </div>
            <div className="plan-content" style={{ whiteSpace: 'pre-wrap', lineHeight: '1.8', color: '#cbd5e1' }}>
              {selectedPlan.content}
            </div>
            <button className="btn btn-primary" onClick={() => setSelectedPlan(null)} style={{ marginTop: '3rem', width: '100%' }}>Fechar Plano</button>
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;
