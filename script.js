(function () {
  const overlay = document.createElement('div');
  overlay.id = 'pageOverlay';
  overlay.style.cssText = `
    position: fixed;
    inset: 0;
    z-index: 99999;
    pointer-events: none;
    background: linear-gradient(135deg, #0d0f1a 0%, #161927 100%);
    opacity: 1;
    transition: opacity 0.3s cubic-bezier(0.77, 0, 0.175, 1);
  `;
  document.documentElement.appendChild(overlay);

  const bar = document.createElement('div');
  bar.style.cssText = `
    position: absolute;
    bottom: 0; left: 0;
    height: 3px;
    width: 0%;
    background: linear-gradient(90deg, #e879a0, #f472b6);
    transition: width 0.3s cubic-bezier(0.77, 0, 0.175, 1);
    border-radius: 999px;
  `;
  overlay.appendChild(bar);

  window.addEventListener('load', () => {
    bar.style.width = '100%';
    setTimeout(() => {
      overlay.style.opacity = '0';
      setTimeout(() => {
        overlay.style.display = 'none';
      }, 300);
    }, 50);
  });

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto') || href.startsWith('tel') || href.startsWith('http') || link.target === '_blank') return;

    overlay.style.display = '';
    overlay.style.pointerEvents = 'all';
    bar.style.width = '0%';
    requestAnimationFrame(() => {
      overlay.style.opacity = '1';
      bar.style.width = '100%';
    });
  });
})();

/* === NAVBAR SCROLL === */
window.addEventListener('scroll', () => {
  const nav = document.getElementById('mainNav');
  if (nav) {
    nav.style.boxShadow = window.scrollY > 50 ? '0 4px 30px rgba(0,0,0,0.4)' : 'none';
  }
});

/* === DOM READY === */
document.addEventListener('DOMContentLoaded', () => {

  /* NAV ACTIVE */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
    const href = link.getAttribute('href');
    if ((currentPage === '' || currentPage === 'index.html') && href === 'index.html') {
      link.classList.add('active');
    } else if (href === currentPage) {
      link.classList.add('active');
    }
  });

  /* ANIMATIONS & OBSERVERS */
  const targets = ['.stat-card', '.skill-card', '.project-card', '.skill-bar-item', '.contact-info-item', '.section-title', '.section-tag'];
  targets.forEach(sel => document.querySelectorAll(sel).forEach(el => el.classList.add('fade-up')));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        entry.target.style.transitionDelay = `${i * 0.07}s`;
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

  const barObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        setTimeout(() => { bar.style.width = bar.getAttribute('data-width') + '%'; }, 200);
        barObserver.unobserve(bar);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.progress-bar[data-width]').forEach(b => barObserver.observe(b));

  /* GITHUB API */
  if (document.getElementById('ghAvatar')) {
    (async () => {
      try {
        const res = await fetch("https://api.github.com/users/douaosman786-ui");
        const d = await res.json();
        document.getElementById('ghAvatar').src = d.avatar_url;
        document.getElementById('ghName').textContent = d.name || d.login;
        document.getElementById('ghLogin').textContent = `@${d.login}`;
        document.getElementById('ghBio').textContent = d.bio || 'Développeur passionné';
        document.getElementById('ghRepos').textContent = d.public_repos;
        document.getElementById('ghFollowers').textContent = d.followers;
        document.getElementById('ghFollowing').textContent = d.following;
        document.getElementById('ghLocation').textContent = d.location || 'Non renseigné';
        document.getElementById('ghLink').href = d.html_url;
        document.getElementById('githubLoading').classList.add('d-none');
        document.getElementById('githubContent').classList.remove('d-none');
      } catch {
        document.getElementById('githubLoading').classList.add('d-none');
        document.getElementById('githubError').classList.remove('d-none');
      }
    })();
  }

  /* =========================
      FORMULAIRE Not Funtionnable
     ========================= */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = e.target.querySelector('button[type="submit"]');
      const originalText = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = 'Sending...';

      try {
        const response = await fetch(contactForm.action, {
          method: 'POST',
          body: new FormData(contactForm),
          headers: { 'Accept': 'application/json' }
        });
        if (response.ok) {
          contactForm.reset();
          alert("Message sent successfully!");
        } else { throw new Error(); }
      } catch (err) {
        alert("Error sending message.");
      } finally {
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
    });
  }

/* ================= CHATBOT UI ================= */
const toggle = document.getElementById('chatbotToggle');
const win = document.getElementById('chatbotWindow');
const chatInput = document.getElementById('chatInput');

if (toggle && win) {
    toggle.addEventListener('click', () => win.classList.toggle('d-none'));
}

if (chatInput) {
    chatInput.addEventListener('keydown', e => { 
        if (e.key === 'Enter') window.sendMessage(); 
    });
}

/* ================= CHATBOT LOGIC ================= */
const RESPONSES = {
    "hi|hello|hey": "Hello! I'm Deksan's virtual assistant. How can I help you today?",
    "who are you|name": "I am the AI assistant of Deksan, a Computer Science Engineering student.",
    "who is deksan": "Deksan is a passionate developer based in Djibouti, specializing in Computer Science.",
    "skills|technologies": "Deksan uses HTML5, CSS3, JavaScript, Node.js, and Python.",
    "projects|portfolio": "Her greatest pride is this portfolio! She also works on web and Android apps.",
    "contact|email": "Email her at douaosman786@gmail.com or use the form.",
    "available|availability": "She is available 4 months a year during university breaks.",
    "passion|hobby|sport": "Outside of coding, Deksan is a huge fan of sports!",
    "default": "I'm not sure I understand. Try asking about skills, projects, or education."
};

// Rendre sendMessage accessible au HTML
window.sendMessage = function() {
    const input = document.getElementById('chatInput');
    if (!input || !input.value.trim()) return;
    
    const text = input.value.trim();
    appendMessage(text, 'user');
    input.value = '';

    const msgs = document.getElementById('chatMessages');
    const typeDiv = document.createElement('div');
    typeDiv.className = 'chat-msg bot';
    typeDiv.id = 'typingIndicator';
    typeDiv.innerHTML = `<div class="chat-typing"><span></span><span></span><span></span></div>`;
    msgs.appendChild(typeDiv);
    msgs.scrollTop = msgs.scrollHeight;

    setTimeout(() => {
        typeDiv.remove();
        appendMessage(getChatbotResponse(text), 'bot');
    }, 800);
};

// Rendre sendQuickReply accessible au HTML
window.sendQuickReply = function(button) {
    const input = document.getElementById('chatInput');
    if (input) {
        input.value = button.innerText;
        window.sendMessage();
        
        const quickReplies = document.getElementById('quickReplies');
        if (quickReplies) quickReplies.style.display = 'none';
    }
};

function getChatbotResponse(msg) {
    const m = msg.toLowerCase();
    for (const [key, val] of Object.entries(RESPONSES)) {
        const pattern = new RegExp(`(${key})`, 'i');
        if (pattern.test(m)) return val;
    }
    return RESPONSES.default;
}

function appendMessage(text, sender) {
    const msgs = document.getElementById('chatMessages');
    if (!msgs) return;
    const div = document.createElement('div');
    div.className = `chat-msg ${sender}`;
    div.innerHTML = `<div class="chat-bubble">${text}</div>`;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
}

  function sendMessage() {
    const input = document.getElementById('chatInput');
    if (!input || !input.value.trim()) return;
    const text = input.value.trim();
    appendMessage(text, 'user');
    input.value = '';

    // Typing Effect
    const msgs = document.getElementById('chatMessages');
    const typeDiv = document.createElement('div');
    typeDiv.className = 'chat-msg bot';
    typeDiv.id = 'typingIndicator';
    typeDiv.innerHTML = `<div class="chat-typing"><span></span><span></span><span></span></div>`;
    msgs.appendChild(typeDiv);

    setTimeout(() => {
      typeDiv.remove();
      appendMessage(getChatbotResponse(text), 'bot');
    }, 800);
  }
});
/* ================= QUICK REPLIES LOGIC ================= */
  window.sendQuickReply = function(button) {
    const text = button.innerText; 
    const input = document.getElementById('chatInput');
    
    if (input) {
      input.value = text; 
      sendMessage();   
    }
    
    
    const quickReplies = document.getElementById('quickReplies');
    if (quickReplies) {
      quickReplies.style.display = 'none';
    }
  };