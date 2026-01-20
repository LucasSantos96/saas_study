import React from 'react';
import { Link } from 'react-router-dom';
import heroImage from '../assets/hero.png';

const LandingPage = () => {
  return (
    <div className="landing-page page-enter">
      <nav>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <div className="logo">EduAI</div>
          <div className="nav-links">
            <a href="#how-it-works">Como Funciona</a>
            <a href="#benefits">Benefícios</a>
            <Link to="/login" style={{ marginLeft: '1rem', color: 'var(--light)' }}>Entrar</Link>
          </div>
          <Link to="/signup">
            <button className="btn btn-primary">Começar Agora</button>
          </Link>
        </div>
      </nav>

      <header className="hero container">
        <div className="hero-content fade-up">
          <h1>Transforme seu aprendizado com inteligência de verdade</h1>
          <p>
            Nossa Inteligência Artificial cria planos de estudo personalizados,
            otimizando seu tempo e garantindo que você foque no que realmente importa.
          </p>
          <Link to="/signup">
            <button className="btn btn-primary" style={{ padding: '1rem 3rem', fontSize: '1.1rem' }}>
              Começar Gratuitamente
            </button>
          </Link>
        </div>
        <div className="hero-image">
          <img src={heroImage} alt="EduAI Hero" />
        </div>
      </header>

      <section id="how-it-works" className="steps container fade-up">
        <h2>Como Funciona</h2>
        <div className="steps-grid">
          <div className="step-card" style={{ animationDelay: '0.1s' }}>
            <div className="step-number">1</div>
            <h3>Escolha o Tema</h3>
            <p>Diga o que você quer aprender, de programação a culinária.</p>
          </div>
          <div className="step-card" style={{ animationDelay: '0.2s' }}>
            <div className="step-number">2</div>
            <h3>Defina o Tempo</h3>
            <p>Informe quanto tempo você tem disponível por dia ou semana.</p>
          </div>
          <div className="step-card" style={{ animationDelay: '0.3s' }}>
            <div className="step-number">3</div>
            <h3>Receba o Plano</h3>
            <p>Nossa IA gera um roteiro completo e detalhado para você.</p>
          </div>
        </div>
      </section>

      <section id="benefits" className="benefits container fade-up">
        <h2>Benefícios Reais</h2>
        <div className="benefits-grid">
          <div className="benefit-card" style={{ animationDelay: '0.1s' }}>
            <span style={{ fontSize: '3rem' }}>⚡</span>
            <h3>Economize Tempo</h3>
            <p>Não perca horas decidindo o que estudar primeiro.</p>
          </div>
          <div className="benefit-card" style={{ animationDelay: '0.2s' }}>
            <span style={{ fontSize: '3rem' }}>🎯</span>
            <h3>Plano Personalizado</h3>
            <p>Feito especificamente para seus objetivos e disponibilidade.</p>
          </div>
          <div className="benefit-card" style={{ animationDelay: '0.3s' }}>
            <span style={{ fontSize: '3rem' }}>📅</span>
            <h3>Organização Automática</h3>
            <p>Cronograma pronto para você apenas seguir e aprender.</p>
          </div>
        </div>
      </section>

      <footer>
        <div className="container">
          <p>&copy; 2024 EduAI - Planos de Estudo com IA. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
