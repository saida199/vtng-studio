/* =============================================
   VTNG STUDIO — script.js
   Formulaire multi-étapes + interactions
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  // ---- ÉTAT GLOBAL ----
  const state = {
    currentStep: 1,
    albumType: null,
    templateChoisi: null,
    prenom: '',
    email: '',
    nbPhotos: '',
    description: '',
    cbDesc: ''
  };

  // ---- ÉLÉMENTS ----
  const steps       = document.querySelectorAll('.form-step');
  const siDots      = document.querySelectorAll('.si-dot');
  const radios      = document.querySelectorAll('input[name="album_type"]');
  const step1Next   = document.getElementById('step1Next');
  const step2Next   = document.getElementById('step2Next');
  const submitBtn   = document.getElementById('submitBtn');
  const openCB      = document.getElementById('openCarteBlanche');

  // ---- TAPE ANIMATION ----
  // Anime les bandes de texte en les faisant défiler
  const tapes = document.querySelectorAll('.header-tape, .footer-tape');
  tapes.forEach(tape => {
    const text = tape.textContent.trim() + ' ';
    tape.innerHTML = `<span style="display:inline-block;animation:scrollTape 28s linear infinite">${text.repeat(6)}</span>`;
  });

  // Injection du keyframe scrollTape dynamiquement
  const styleSheet = document.createElement('style');
  styleSheet.textContent = `
    @keyframes scrollTape {
      0%   { transform: translateX(0); }
      100% { transform: translateX(-50%); }
    }
    .template-card { cursor: default; }
    .template-card.selected { box-shadow: 0 0 0 2px var(--bourgogne); }
  `;
  document.head.appendChild(styleSheet);

  // ---- NAVIGATION FORMULAIRE ----
  function showStep(n) {
    steps.forEach(s => s.classList.remove('active'));
    const target = document.getElementById(`step-${n}`);
    if (target) target.classList.add('active');

    siDots.forEach((dot, i) => {
      dot.classList.remove('active', 'done');
      if (i + 1 === n) dot.classList.add('active');
      if (i + 1 < n)  dot.classList.add('done');
    });

    state.currentStep = n;
    // Scroll vers le formulaire
    document.getElementById('commander').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Bouton "Continuer" step 1
  if (step1Next) {
    step1Next.addEventListener('click', () => {
      applyAlbumType();
      showStep(2);
    });
  }

  // Sélection du type d'album
  radios.forEach(r => {
    r.addEventListener('change', () => {
      state.albumType = r.value;
      if (step1Next) step1Next.disabled = false;
    });
  });

  function applyAlbumType() {
    const templateGroup = document.getElementById('template-select-group');
    const cbGroup       = document.getElementById('cb-group');

    if (!templateGroup || !cbGroup) return;

    templateGroup.style.display = 'none';
    cbGroup.style.display       = 'none';

    if (state.albumType === 'template') {
      templateGroup.style.display = 'block';
    } else if (state.albumType === 'carte_blanche') {
      cbGroup.style.display = 'block';
    }
    // mariage = pas de champ supplémentaire spécifique
  }

  // Bouton "Continuer" step 2
  if (step2Next) {
    step2Next.addEventListener('click', () => {
      if (!validateStep2()) return;
      buildRecap();
      showStep(3);
    });
  }

  // Boutons "Retour"
  document.querySelectorAll('.back-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      showStep(state.currentStep - 1);
    });
  });

  // ---- VALIDATION STEP 2 ----
  function validateStep2() {
    const prenom = document.getElementById('prenom');
    const email  = document.getElementById('email');
    const photos = document.getElementById('nb_photos');
    const desc   = document.getElementById('description');

    let valid = true;
    const fields = [prenom, email, photos, desc];

    fields.forEach(f => {
      if (f) {
        f.style.borderColor = '';
        if (!f.value.trim()) {
          f.style.borderColor = '#e05555';
          valid = false;
        }
      }
    });

    if (photos) {
      const n = parseInt(photos.value, 10);
      if (isNaN(n) || n < 30 || n > 100) {
        photos.style.borderColor = '#e05555';
        valid = false;
        showError('Le nombre de photos doit être entre 30 et 100.');
      }
    }

    if (state.albumType === 'template') {
      const sel = document.getElementById('template_choisi');
      if (sel && !sel.value) {
        sel.style.borderColor = '#e05555';
        valid = false;
      }
    }

    if (state.albumType === 'carte_blanche') {
      const cb = document.getElementById('cb_desc');
      if (cb && !cb.value.trim()) {
        cb.style.borderColor = '#e05555';
        valid = false;
      }
    }

    return valid;
  }

  function showError(msg) {
    // Feedback léger dans la console — peut être remplacé par un toast
    console.warn('[VTNG Studio]', msg);
  }

  // ---- RÉCAP ----
  function buildRecap() {
    const prenom     = document.getElementById('prenom').value.trim();
    const email      = document.getElementById('email').value.trim();
    const photos     = document.getElementById('nb_photos').value.trim();
    const desc       = document.getElementById('description').value.trim();
    const templateEl = document.getElementById('template_choisi');
    const cbEl       = document.getElementById('cb_desc');

    state.prenom = prenom;
    state.email  = email;

    let typeLabel = '';
    let prix = 35;

    if (state.albumType === 'template') {
      typeLabel  = `Template : <strong>${templateEl ? templateEl.value : '—'}</strong>`;
      state.templateChoisi = templateEl ? templateEl.value : '';
    } else if (state.albumType === 'carte_blanche') {
      typeLabel = 'Carte blanche';
    } else if (state.albumType === 'mariage') {
      typeLabel = '💍 Album Mariage';
      prix = 80;
    }

    let extraLine = '';
    if (state.albumType === 'carte_blanche' && cbEl && cbEl.value.trim()) {
      extraLine = `<div style="margin-top:12px"><strong>Vision :</strong> ${cbEl.value.trim()}</div>`;
    }

    const recapEl = document.getElementById('recap-content');
    if (recapEl) {
      recapEl.innerHTML = `
        <div>👤 <strong>${prenom}</strong> — ${email}</div>
        <div>📦 ${typeLabel}</div>
        <div>🖼️ <strong>${photos} photos</strong> à traiter</div>
        <div style="margin-top:12px;font-style:italic;opacity:0.85;">💬 ${desc}</div>
        ${extraLine}
        <div class="recap-price">${prix} €</div>
      `;
    }
  }

  // ---- SOUMISSION ----
  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      submitBtn.textContent = 'Envoi en cours…';
      submitBtn.disabled = true;

      // Simulation d'envoi (à remplacer par un vrai appel API / mailto)
      setTimeout(() => {
        const successPrenom = document.getElementById('success-prenom');
        if (successPrenom) successPrenom.textContent = state.prenom;
        showStep('success');
        siDots.forEach(d => d.classList.remove('active', 'done'));
      }, 1400);
    });
  }

  // ---- RESET ----
  window.resetForm = function () {
    // Reset radios
    radios.forEach(r => r.checked = false);
    if (step1Next) step1Next.disabled = true;

    // Reset champs
    const ids = ['prenom','email','nb_photos','description','template_choisi','cb_desc'];
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        if (el.tagName === 'SELECT') el.selectedIndex = 0;
        else el.value = '';
        el.style.borderColor = '';
      }
    });

    // Reset state
    Object.assign(state, {
      currentStep: 1, albumType: null, templateChoisi: null,
      prenom: '', email: '', nbPhotos: '', description: '', cbDesc: ''
    });

    if (submitBtn) {
      submitBtn.textContent = 'Envoyer ma demande ✦';
      submitBtn.disabled = false;
    }

    showStep(1);
  };

  // ---- BOUTONS "CHOISIR CE TEMPLATE" ----
  document.querySelectorAll('.choose-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const templateName = btn.dataset.template;

      // Cocher le radio "template"
      const radioTemplate = document.querySelector('input[value="template"]');
      if (radioTemplate) {
        radioTemplate.checked = true;
        state.albumType = 'template';
        if (step1Next) step1Next.disabled = false;
      }

      // Pré-sélectionner dans le select
      const sel = document.getElementById('template_choisi');
      if (sel) {
        for (let i = 0; i < sel.options.length; i++) {
          if (sel.options[i].value === templateName) {
            sel.selectedIndex = i;
            break;
          }
        }
      }

      // Afficher les bons champs
      applyAlbumType();

      // Scroller vers le formulaire et passer à l'étape 2
      showStep(2);
    });
  });

  // ---- BOUTON "CARTE BLANCHE" (section templates) ----
  if (openCB) {
    openCB.addEventListener('click', () => {
      const radioCB = document.querySelector('input[value="carte_blanche"]');
      if (radioCB) {
        radioCB.checked = true;
        state.albumType = 'carte_blanche';
        if (step1Next) step1Next.disabled = false;
      }
      applyAlbumType();
      showStep(2);
    });
  }

  // ---- ANIMATIONS D'ENTRÉE AU SCROLL ----
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  const animElements = document.querySelectorAll(
    '.step, .template-card, .tarif-card, .carte-blanche, .hero-content'
  );

  animElements.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = `opacity 0.6s ease ${i * 0.08}s, transform 0.6s ease ${i * 0.08}s`;
    observer.observe(el);
  });

  // ---- EFFET HOVER SUR LES TEMPLATE CARDS ----
  document.querySelectorAll('.template-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.3s ease, box-shadow 0.3s ease';
    });
  });

  // ---- NAV ACTIVE STATE ----
  const sections = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav a');

  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => link.style.opacity = '0.7');
        const activeLink = document.querySelector(`.nav a[href="#${entry.target.id}"]`);
        if (activeLink) activeLink.style.opacity = '1';
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => navObserver.observe(s));

  console.log('%cVTNG Studio 🌹', 'color:#C4996A;font-family:Georgia,serif;font-size:18px;font-style:italic;');
  console.log('%cAlbums photo personnalisés — fait avec cœur.', 'color:#6B1A2A;font-size:12px;');

});
