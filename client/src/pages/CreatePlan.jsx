import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const CreatePlan = () => {
  const [theme, setTheme] = useState('');
  const [time, setTime] = useState('1 mês');
  const [customDays, setCustomDays] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (!storedUser || !token) {
      navigate('/login');
    } else {
      setUser(JSON.parse(storedUser));
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const token = localStorage.getItem('token');

    const finalTime = time === 'custom' ? `${customDays} dias` : time;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 65000); // 65 seconds timeout

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/plans`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ theme, time: finalTime }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      const data = await response.json();
      if (response.ok) {
        navigate(`/view-plan/${data.id}`, { state: { newPlan: true } });
      } else {
        setError(data.error || 'Erro ao gerar o plano. Tente novamente.');
        setLoading(false);
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        setError('A geração do plano está demorando mais que o esperado. Por favor, verifique seus planos em alguns instantes ou tente novamente.');
      } else {
        setError('Erro ao conectar com o servidor.');
      }
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="auth-container page-enter">
        <div className="auth-card loading-screen">
          <div className="spinner"></div>
          <h2>Gerando seu plano...</h2>
          <p>Nossa IA está criando seu plano personalizado<span className="loading-dots"></span></p>
          <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--gray)' }}>
            Isso pode levar alguns segundos. Estamos organizando os melhores conteúdos para você!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container page-enter">
      <div className="auth-card" style={{ textAlign: 'left', maxWidth: '550px' }}>
        <h2 style={{ marginBottom: '1rem' }}>Novo Plano de Estudos</h2>
        <p style={{ marginBottom: '2rem', color: 'var(--gray)' }}>
          Conte para nossa IA o que você deseja aprender e em quanto tempo.
        </p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>O que você quer aprender?</label>
            <input 
              type="text" 
              placeholder="Ex: Python para iniciantes, Marketing Digital, Fotografia..." 
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              required 
            />
          </div>

          <div className="form-group" style={{ position: 'relative' }}>
            <label>Quanto tempo você tem disponível?</label>
            <select 
              className="form-select"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
            >
              <option value="1 semana">1 semana</option>
              <option value="2 semanas">2 semanas</option>
              <option value="1 mês">1 mês</option>
              <option value="2 meses">2 meses</option>
              <option value="3 meses">3 meses</option>
              <option value="custom">Personalizado (dias)</option>
            </select>
            <span style={{ position: 'absolute', right: '1rem', top: '2.8rem', pointerEvents: 'none', color: 'var(--gray)' }}>▼</span>
          </div>

          {time === 'custom' && (
            <div className="form-group animate-in">
              <label>Quantos dias?</label>
              <input 
                type="number" 
                placeholder="Ex: 5, 10, 45..." 
                value={customDays}
                onChange={(e) => setCustomDays(e.target.value)}
                min="1"
                required 
              />
            </div>
          )}

          <div style={{ display: 'flex', gap: '1rem', marginTop: '3rem' }}>
            <button type="button" className="btn" onClick={() => navigate('/dashboard')} style={{ flex: 1, background: 'rgba(255,255,255,0.05)' }}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>
              Gerar meu plano
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePlan;
