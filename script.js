/**
 * SAÚDE E ESTÉTICA DRA. VANESSA VICENTE
 * script.js — Funcionalidades JavaScript
 * Vanilla JS puro · Comentado em português
 */

'use strict';

/* ─────────────────────────────────────────────────────────────
   INICIALIZAÇÃO
   ───────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initHamburger();
  initSmoothScroll();
  initParticles();
  initTabs();
  initFadeIn();
  initCounters();
  initPhoneMask();
  initForm();
  initInstaVideos();
});


/* ─────────────────────────────────────────────────────────────
   HEADER — borda mais intensa ao rolar
   ───────────────────────────────────────────────────────────── */
function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
}


/* ─────────────────────────────────────────────────────────────
   MENU HAMBURGUER — mobile
   ───────────────────────────────────────────────────────────── */
function initHamburger() {
  const hamburger  = document.getElementById('hamburger');
  const navOverlay = document.getElementById('navOverlay');
  const mobileLinks = document.querySelectorAll('.nav-mobile-link, .nav-mobile-cta');

  if (!hamburger || !navOverlay) return;

  // Abre/fecha menu
  hamburger.addEventListener('click', () => {
    const isOpen = navOverlay.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Fecha ao clicar em link
  mobileLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Fecha ao clicar no overlay
  navOverlay.addEventListener('click', (e) => {
    if (e.target === navOverlay) closeMenu();
  });

  function closeMenu() {
    navOverlay.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
}


/* ─────────────────────────────────────────────────────────────
   SMOOTH SCROLL — navegação suave entre seções
   ───────────────────────────────────────────────────────────── */
function initSmoothScroll() {
  // Altura do header fixo
  const headerHeight = 80;

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const top = target.getBoundingClientRect().top
                + window.scrollY
                - headerHeight;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}


/* ─────────────────────────────────────────────────────────────
   PARTÍCULAS DOURADAS — canvas no hero
   ───────────────────────────────────────────────────────────── */
function initParticles() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;

  const ctx    = canvas.getContext('2d');
  let particles = [];
  let animId;

  // Ajusta canvas ao tamanho da seção hero
  const hero = canvas.parentElement;

  function resize() {
    canvas.width  = hero.offsetWidth;
    canvas.height = hero.offsetHeight;
  }

  // Classe partícula
  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x     = Math.random() * canvas.width;
      this.y     = Math.random() * canvas.height;
      this.size  = Math.random() * 1.5 + 0.3;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.speedY = (Math.random() - 0.5) * 0.3 - 0.1;
      this.opacity = Math.random() * 0.4 + 0.05;
      this.life   = 0;
      this.maxLife = Math.random() * 300 + 200;
    }

    update() {
      this.x    += this.speedX;
      this.y    += this.speedY;
      this.life += 1;

      // Fade in/out
      const halfLife = this.maxLife / 2;
      if (this.life < halfLife) {
        this.currentOpacity = (this.life / halfLife) * this.opacity;
      } else {
        this.currentOpacity = ((this.maxLife - this.life) / halfLife) * this.opacity;
      }

      if (this.life > this.maxLife) this.reset();
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = this.currentOpacity || 0;
      ctx.fillStyle   = '#C9A96E';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Cria partículas
  function createParticles(count) {
    particles = [];
    for (let i = 0; i < count; i++) {
      const p = new Particle();
      // Distribui aleatoriamente no início
      p.life = Math.random() * p.maxLife;
      particles.push(p);
    }
  }

  // Loop de animação
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    animId = requestAnimationFrame(animate);
  }

  // Inicializa
  resize();
  createParticles(80);
  animate();

  // Redimensionamento
  const resizeObs = new ResizeObserver(() => {
    resize();
    createParticles(80);
  });
  resizeObs.observe(hero);

  // Pausa quando fora do viewport (performance)
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animate();
      } else {
        cancelAnimationFrame(animId);
      }
    });
  });
  observer.observe(canvas);
}


/* ─────────────────────────────────────────────────────────────
   SISTEMA DE ABAS — procedimentos
   ───────────────────────────────────────────────────────────── */
function initTabs() {
  const tabBtns   = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  if (!tabBtns.length) return;

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');

      // Remove active de todos
      tabBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });

      tabPanels.forEach(p => p.classList.remove('active'));

      // Ativa o clicado
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const panel = document.getElementById(`tab-${targetTab}`);
      if (panel) panel.classList.add('active');
    });
  });
}


/* ─────────────────────────────────────────────────────────────
   FADE-IN — animação ao entrar no viewport
   ───────────────────────────────────────────────────────────── */
function initFadeIn() {
  const elements = document.querySelectorAll('.fade-in');

  if (!elements.length) return;

  // Respeita prefers-reduced-motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    elements.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
  );

  elements.forEach(el => observer.observe(el));
}


/* ─────────────────────────────────────────────────────────────
   CONTADORES ANIMADOS — ao entrar no viewport
   ───────────────────────────────────────────────────────────── */
function initCounters() {
  const counters = document.querySelectorAll('.counter-number[data-target]');
  if (!counters.length) return;

  // Não anima se preferência de redução de movimento
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    counters.forEach(el => {
      const target = parseInt(el.getAttribute('data-target'), 10);
      const suffix = el.getAttribute('data-suffix') || '';
      const type   = el.getAttribute('data-type');
      el.textContent = (type === 'year') ? target : `${target.toLocaleString('pt-BR')}${suffix}`;
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        animateCounter(entry.target);
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(el => observer.observe(el));
}

function animateCounter(el) {
  const target   = parseInt(el.getAttribute('data-target'), 10);
  const suffix   = el.getAttribute('data-suffix') || '';
  const type     = el.getAttribute('data-type');
  const duration = 2000; // ms
  const start    = performance.now();

  // Valor inicial
  const startVal = type === 'year' ? target - 4 : 0;

  function step(timestamp) {
    const elapsed  = timestamp - start;
    const progress = Math.min(elapsed / duration, 1);

    // Easing suave
    const ease = 1 - Math.pow(1 - progress, 3);

    const current = Math.round(startVal + (target - startVal) * ease);

    if (type === 'year') {
      el.textContent = current;
    } else {
      el.textContent = `${current.toLocaleString('pt-BR')}${suffix}`;
    }

    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}


/* ─────────────────────────────────────────────────────────────
   MÁSCARA DE TELEFONE
   ───────────────────────────────────────────────────────────── */
function initPhoneMask() {
  const phoneInput = document.getElementById('telefone');
  if (!phoneInput) return;

  phoneInput.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, ''); // Remove não-dígitos

    if (value.length > 11) value = value.slice(0, 11);

    // Aplica máscara: (XX) XXXXX-XXXX
    if (value.length <= 2) {
      value = value.replace(/^(\d{0,2})/, '($1');
    } else if (value.length <= 7) {
      value = value.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
    } else {
      value = value.replace(/^(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
    }

    e.target.value = value;
  });

  // Não permite colar texto inválido
  phoneInput.addEventListener('paste', (e) => {
    e.preventDefault();
    const pasted = (e.clipboardData || window.clipboardData).getData('text');
    phoneInput.value = pasted.replace(/\D/g, '').slice(0, 11);
    phoneInput.dispatchEvent(new Event('input'));
  });
}


/* ─────────────────────────────────────────────────────────────
   FORMULÁRIO — validação e integração WhatsApp
   ───────────────────────────────────────────────────────────── */
function initForm() {
  const btnAgendar = document.getElementById('btnAgendar');
  const formError  = document.getElementById('formError');

  if (!btnAgendar) return;

  btnAgendar.addEventListener('click', () => {
    // Limpa erro anterior
    if (formError) formError.textContent = '';

    // Coleta campos
    const nome        = document.getElementById('nome');
    const telefone    = document.getElementById('telefone');
    const procedimento = document.getElementById('procedimento');
    const origem      = document.getElementById('origem');
    const mensagem    = document.getElementById('mensagem');

    // Validação
    if (!nome || !nome.value.trim()) {
      showError('Por favor, informe seu nome completo.');
      nome && nome.focus();
      return;
    }

    const phone = telefone ? telefone.value.replace(/\D/g, '') : '';
    if (phone.length < 10) {
      showError('Por favor, informe um número de WhatsApp válido.');
      telefone && telefone.focus();
      return;
    }

    if (!procedimento || !procedimento.value) {
      showError('Por favor, selecione o procedimento de interesse.');
      procedimento && procedimento.focus();
      return;
    }

    // Monta mensagem formatada para WhatsApp
    const origemVal   = origem && origem.value ? origem.value : 'Não informado';
    const mensagemVal = mensagem && mensagem.value.trim()
      ? mensagem.value.trim()
      : 'Nenhuma mensagem adicional.';

    const whatsMsg = [
      '👋 *Olá, Dra. Vanessa!*',
      '',
      'Gostaria de agendar uma consulta:',
      '',
      `*Nome:* ${nome.value.trim()}`,
      `*Telefone:* ${telefone.value.trim()}`,
      `*Procedimento:* ${procedimento.value}`,
      `*Como nos conheceu:* ${origemVal}`,
      '',
      `*Mensagem:* ${mensagemVal}`,
      '',
      '_Mensagem enviada pelo site._'
    ].join('\n');

    const encoded = encodeURIComponent(whatsMsg);
    const url     = `https://wa.me/5581982692248?text=${encoded}`;

    // Abre WhatsApp
    window.open(url, '_blank', 'noopener,noreferrer');

    // Feedback visual no botão
    const originalText = btnAgendar.textContent;
    btnAgendar.textContent = '✓ Redirecionando para o WhatsApp...';
    btnAgendar.disabled = true;

    setTimeout(() => {
      btnAgendar.textContent = originalText;
      btnAgendar.disabled = false;
    }, 3000);
  });

  function showError(msg) {
    if (!formError) return;
    formError.textContent = msg;
    formError.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}


/* ─────────────────────────────────────────────────────────────
   VÍDEOS DA GALERIA INSTAGRAM — play no hover / pause ao sair
   ───────────────────────────────────────────────────────────── */
function initInstaVideos() {
  const videoItems = document.querySelectorAll('.insta-video-item');
  if (!videoItems.length) return;

  videoItems.forEach(item => {
    const video = item.querySelector('.insta-video');
    if (!video) return;

    // Play ao entrar com mouse
    item.addEventListener('mouseenter', () => {
      video.play().catch(() => {}); // ignora erro de autoplay policy
    });

    // Pause ao sair
    item.addEventListener('mouseleave', () => {
      video.pause();
      video.currentTime = 0;
    });

    // Touch: toggle play/pause
    item.addEventListener('click', () => {
      if (video.paused) {
        video.play().catch(() => {});
      } else {
        video.pause();
        video.currentTime = 0;
      }
    });

    // IntersectionObserver: pausa quando sai do viewport (performance)
    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) {
          video.pause();
          video.currentTime = 0;
        }
      });
    }, { threshold: 0 });

    obs.observe(item);
  });
}
