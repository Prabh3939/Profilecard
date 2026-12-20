// Recruiter chat replies, based on the CV.
const recruiterAnswers = {
  'Why should we hire you?': 'I bring hands-on full-stack experience from my Development Trainee role at GlobalLogic, where I worked on API mapping, Redux state management, and React-based features in a regular sprint cycle. I’m pursuing an MCA at GGSIPU after completing a BCA at Symbiosis International University. My certifications include MERN Full Stack Development (Uncodemy), a Web Development Bootcamp (Codekaro), and IBM’s Introduction to Cloud.',
  'Major skills?': 'My stack includes JavaScript, Java, Python, and SQL; React, Redux, Tailwind CSS, HTML, and CSS; and Node.js with Express. I’ve worked with REST APIs, authentication, React Hooks and Router, and state management. Databases include MongoDB/Atlas, MySQL, and SQLite. I also use Git/GitHub, Postman, Render, and Vercel, with project experience in Flask and scikit-learn.',
  'Strengths?': 'I’m comfortable connecting frontend interfaces, APIs, and application state. At GlobalLogic, API mapping and Redux-based state management helped improve frontend efficiency, and I delivered full-stack features in a sprint cadence. My projects range from AI-powered wellbeing recommendations to a MERN text-to-image app. I’ve also coordinated the VIPS-TC Alfresco sports meet. I speak English professionally and Hindi and Punjabi natively.',
  'Weaknesses?': 'One of my weaknesses is that sometimes I spend too much time trying to solve a problem independently. However, I am working on improving my time management and learning when to seek guidance so that I can work more efficiently',
  'Projects built / why are you a good fit for the role?': 'I built three projects: An urban loneliness platform that assesses mood, sleep, social interaction, workload, and screen time with a React/Flask Random Forest model, then offers wellbeing recommendations (SDGs 3 and 11); a MERN app that turns prompts into images, with authentication, API integration, and MongoDB-backed data; and a React recipe site with API search, alphabetical filters, recipe cards, and detail pages. Together they show full-stack delivery, AI/ML integration, and responsive UI development.'
};

const copyButton = document.querySelector('.copy-button');
const copyStatus = document.querySelector('.copy-status');
const themeButton = document.querySelector('.theme-toggle');
const themeIcon = document.querySelector('.theme-icon');
const themeLabel = document.querySelector('.theme-label');
const contactEmail = document.querySelector('.contact-email');
const saveContactButton = document.querySelector('#save-contact');
const contactStatus = document.querySelector('.contact-status');

function setTheme(theme, save = false) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute(
    'content', theme === 'dark' ? '#141914' : '#f5f3ec'
  );
  const isDark = theme === 'dark';
  themeButton.setAttribute('aria-pressed', String(isDark));
  themeButton.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} theme`);
  themeIcon.textContent = isDark ? '☼' : '☾';
  themeLabel.textContent = isDark ? 'Light mode' : 'Dark mode';
  if (save) {
    try { localStorage.setItem('profile-theme', theme); } catch {}
  }
}

setTheme(document.documentElement.dataset.theme || 'light');

const email = contactEmail.textContent.trim();
contactEmail.href = `mailto:${email}`;

themeButton.addEventListener('click', () => {
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true);
});

copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(contactEmail.textContent.trim());
    copyStatus.textContent = 'Email copied to clipboard.';
  } catch {
    copyStatus.textContent = 'Copy unavailable here. Select the email address above.';
  }
});

function escapeVCard(value) {
  return value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

saveContactButton.addEventListener('click', () => {
  const name = document.querySelector('.contact-name').textContent.trim();
  const role = document.querySelector('.role-label').textContent.trim();
  const website = document.querySelector('.website-link').href;
  const nameParts = name.split(/\s+/);
  const familyName = nameParts.pop() || '';
  const givenName = nameParts.join(' ');
  const vcard = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeVCard(familyName)};${escapeVCard(givenName)};;;`,
    `FN:${escapeVCard(name)}`,
    `TITLE:${escapeVCard(role)}`,
    `EMAIL;TYPE=INTERNET:${escapeVCard(contactEmail.textContent.trim())}`,
    `URL:${escapeVCard(website)}`,
    'END:VCARD',
    ''
  ].join('\r\n');

  const file = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
  const fileUrl = URL.createObjectURL(file);
  const downloadLink = document.createElement('a');
  const filename = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.vcf`;
  downloadLink.href = fileUrl;
  downloadLink.download = filename;
  document.body.append(downloadLink);
  downloadLink.click();
  downloadLink.remove();
  window.setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);
  contactStatus.textContent = 'Your contact file is ready. The download should start shortly.';
});

// Open and close the small recruiter chat panel.
const chatLauncher = document.querySelector('.chat-launcher');
const chatPanel = document.querySelector('.chat-panel');
const chatClose = document.querySelector('.chat-close');
const chatMessages = document.querySelector('.chat-messages');
const chatTyping = document.querySelector('.chat-typing');
const chatQuestions = [...document.querySelectorAll('.chat-question')];

function setChatOpen(isOpen) {
  chatPanel.hidden = !isOpen;
  chatLauncher.setAttribute('aria-expanded', String(isOpen));
  chatLauncher.setAttribute('aria-label', isOpen ? 'Close recruiter chat' : 'Open recruiter chat');
  if (isOpen) chatClose.focus();
}

chatLauncher.addEventListener('click', () => {
  setChatOpen(chatPanel.hidden);
});

chatClose.addEventListener('click', () => {
  setChatOpen(false);
  chatLauncher.focus();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !chatPanel.hidden) {
    setChatOpen(false);
    chatLauncher.focus();
  }
});

function addChatBubble(message, sender) {
  const bubble = document.createElement('p');
  bubble.className = `chat-bubble ${sender}-bubble`;
  bubble.textContent = message;
  chatMessages.append(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Show the selected question, pause briefly, then display its reply.
chatQuestions.forEach((button) => {
  button.addEventListener('click', () => {
    const question = button.textContent.trim();
    addChatBubble(question, 'user');
    chatTyping.hidden = false;
    chatQuestions.forEach((chip) => { chip.disabled = true; });

    window.setTimeout(() => {
      chatTyping.hidden = true;
      addChatBubble(recruiterAnswers[question], 'bot');
      chatQuestions.forEach((chip) => { chip.disabled = false; });
    }, 650);
  });
});
