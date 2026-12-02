'use strict';

const invitationConfig = {
  telegramUsername: 'EGOR_ANARCHOVICH_VICIOUS',
  soundtrack: 'assets/december-theme.mp3',
};

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const opening = document.querySelector('.opening');
const openButton = document.querySelector('#open-invitation');
const storyTitle = document.querySelector('#letter-title');
const wordmark = document.querySelector('#wordmark');
let openingAnimation = false;
wordmark.href = '#opening';

function showStory(focusTitle = false) {
  document.documentElement.classList.add('unsealed');
  wordmark.href = '#story';
  if (!focusTitle) return;

  window.scrollTo({ top: 0, behavior: 'instant' });
  storyTitle.focus({ preventScroll: true });
}

openButton.addEventListener('click', () => {
  if (openingAnimation) return;
  if (motion.matches) {
    showStory(true);
    return;
  }

  openingAnimation = true;
  openButton.disabled = true;
  opening.classList.add('unfolding');
  window.setTimeout(() => {
    opening.classList.add('fading');
    window.setTimeout(() => showStory(true), 340);
  }, 1120);
});

if (window.location.hash && window.location.hash !== '#opening') showStory();

document.querySelectorAll('.snowfall').forEach((layer) => {
  const flakes = document.createDocumentFragment();
  for (let i = 0; i < 38; i += 1) {
    const flake = document.createElement('span');
    const duration = 10 + Math.random() * 15;
    flake.className = 'flake';
    flake.style.setProperty('--x', `${Math.random() * 100}%`);
    flake.style.setProperty('--size', `${1.35 + Math.random() * 2.45}px`);
    flake.style.setProperty('--duration', `${duration}s`);
    flake.style.setProperty('--delay', `${-Math.random() * duration}s`);
    flake.style.setProperty('--drift', `${12 + Math.random() * 56}px`);
    flake.style.setProperty('--opacity', (0.25 + Math.random() * 0.63).toFixed(2));
    flakes.append(flake);
  }
  layer.append(flakes);
});

const countdown = document.querySelector('.countdown');
const countdownCaption = document.querySelector('#countdown-caption');
const startsAt = Date.parse(countdown.dataset.start);
const countdownDigits = Array.from(countdown.querySelectorAll('[data-unit]'));
let countdownInterval;

function updateCountdown() {
  const seconds = Math.max(0, Math.ceil((startsAt - Date.now()) / 1000));
  const parts = [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ];

  countdownDigits.forEach((element, index) => {
    const value = String(parts[index]).padStart(2, '0');
    if (element.textContent !== value) element.textContent = value;
  });

  if (seconds === 0) {
    countdownCaption.textContent = 'Время встречи наступило';
    window.clearInterval(countdownInterval);
  }
}

if (Number.isFinite(startsAt)) {
  countdown.hidden = false;
  countdownInterval = window.setInterval(updateCountdown, 250);
  updateCountdown();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateCountdown();
  });
}

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  document.documentElement.classList.add('reveal-ready');
  document.querySelectorAll('[data-reveal]').forEach((element) => revealObserver.observe(element));
}

const audio = document.querySelector('#soundtrack');
const musicButton = document.querySelector('.music-button');
const musicStatus = document.querySelector('.music-status');
let wantsMusic = false;
let musicRequest = 0;
audio.volume = 0.62;

function updateMusicButton() {
  musicButton.setAttribute('aria-pressed', String(wantsMusic));
  musicButton.setAttribute('aria-label', wantsMusic ? 'Выключить музыку' : 'Включить музыку');
}

audio.addEventListener('play', updateMusicButton);
audio.addEventListener('pause', () => {
  if (audio.paused) wantsMusic = false;
  updateMusicButton();
});

musicButton.addEventListener('click', async () => {
  const request = ++musicRequest;
  wantsMusic = !wantsMusic;
  updateMusicButton();
  musicStatus.textContent = '';

  if (!wantsMusic) {
    audio.pause();
    return;
  }

  if (!audio.getAttribute('src')) audio.src = invitationConfig.soundtrack;
  try {
    await audio.play();
  } catch {
    if (request !== musicRequest) return;
    wantsMusic = false;
    updateMusicButton();
    musicStatus.textContent = 'Музыка не включилась. Попробуй ещё раз.';
  }
});

const cat = document.querySelector('#pet-cat');
const catMessage = document.querySelector('#cat-message');
const catLines = [
  'Мур-р-р. Кажется, ты ему нравишься.',
  'Поздравляю, ты в списке любимых людей.',
  'Секрет раскрыт. Котик тоже ждёт субботу.',
];
let pets = 0;
let purrTimer;

cat.addEventListener('click', () => {
  catMessage.textContent = catLines[pets % catLines.length];
  pets += 1;
  cat.classList.remove('purring');
  void cat.offsetWidth;
  cat.classList.add('purring');
  window.clearTimeout(purrTimer);
  purrTimer = window.setTimeout(() => cat.classList.remove('purring'), 750);
});

const secret = document.querySelector('#secret');
const secretLine = document.querySelector('#secret-line');

secret.addEventListener('click', () => {
  secretLine.hidden = !secretLine.hidden;
  secret.setAttribute('aria-expanded', String(!secretLine.hidden));
});

const responseButtons = Array.from(document.querySelectorAll('[data-reply]'));
const replyResult = document.querySelector('#reply-result');
const replyCat = replyResult.querySelector('.reply-cat');
const replyMessage = replyResult.querySelector('.reply-message');
const sendReply = document.querySelector('#send-reply');
const replyHint = replyResult.querySelector('.reply-hint');
const replyText = document.querySelector('#reply-text');
const copyStatus = document.querySelector('#copy-status');
const particles = replyResult.querySelector('.celebration');
const replyUsername = invitationConfig.telegramUsername.trim().replace(/^@/, '');
const hasRecipient = /^[a-z][a-z0-9_]{3,31}$/i.test(replyUsername);
const publicPage = window.location.protocol === 'https:' && window.location.hostname !== 'localhost';
const pageUrl = publicPage ? new URL(window.location.href) : null;
if (pageUrl) pageUrl.hash = '';
let celebrationTimer;
let replyRevision = 0;

function celebrate() {
  replyResult.classList.remove('celebrating');
  particles.replaceChildren();
  window.clearTimeout(celebrationTimer);
  if (motion.matches) return;

  const burst = document.createDocumentFragment();
  for (let i = 0; i < 30; i += 1) {
    const spark = document.createElement('span');
    const angle = i * 2.39996;
    const spread = 26 + Math.random() * 68;
    spark.className = 'spark';
    spark.textContent = i % 2 === 0 ? '✦' : '❄';
    spark.style.setProperty('--dx', `${Math.cos(angle) * spread * 1.65}px`);
    spark.style.setProperty('--dy', `${Math.sin(angle) * spread}px`);
    spark.style.setProperty('--delay', `${i * 7}ms`);
    spark.style.setProperty('--angle', `${i * 13}deg`);
    spark.style.setProperty('--size', `${7 + Math.random() * 9}px`);
    burst.append(spark);
  }
  particles.append(burst);
  void replyResult.offsetWidth;
  replyResult.classList.add('celebrating');
  celebrationTimer = window.setTimeout(() => {
    particles.replaceChildren();
    replyResult.classList.remove('celebrating');
  }, 1450);
}

responseButtons.forEach((button) => {
  button.addEventListener('click', () => {
    replyRevision += 1;
    const positive = button.dataset.reply === 'yes' || button.dataset.reply === 'maybe';
    const answer = button.textContent.trim();
    responseButtons.forEach((option) => option.setAttribute('aria-pressed', String(option === button)));

    replyText.value = answer;
    replyText.hidden = true;
    copyStatus.textContent = '';
    replyResult.hidden = false;
    replyCat.hidden = !positive;
    replyMessage.textContent = positive
      ? 'Ура! Тогда до встречи в субботу. Уже жду :)'
      : button.dataset.reply === 'no' ? 'Понимаю. Спасибо, что ответила :)' : 'Конечно. Давай придумаем, как нам обоим будет удобно.';

    const draft = encodeURIComponent(answer);
    sendReply.textContent = hasRecipient ? 'Открыть наш чат' : 'Открыть Telegram';
    if (hasRecipient) {
      sendReply.href = `https://t.me/${replyUsername}?text=${draft}`;
      replyHint.textContent = 'В Telegram откроется черновик ответа.';
    } else if (pageUrl) {
      sendReply.href = `https://t.me/share/url?url=${encodeURIComponent(pageUrl.href)}&text=${draft}`;
      replyHint.textContent = 'Выбери наш чат. В черновике появятся твой ответ и ссылка на приглашение.';
    } else {
      sendReply.href = 'https://web.telegram.org/';
      replyHint.textContent = 'Скопируй ответ и вставь его в наш чат в Telegram.';
    }

    if (positive) {
      celebrate();
    } else {
      window.clearTimeout(celebrationTimer);
      particles.replaceChildren();
      replyResult.classList.remove('celebrating');
    }
  });
});

document.querySelector('#copy-reply').addEventListener('click', async (event) => {
  const copyButton = event.currentTarget;
  const revision = replyRevision;
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(replyText.value);
      if (revision === replyRevision) copyStatus.textContent = 'Ответ скопирован.';
      return;
    } catch {
      if (revision !== replyRevision) return;
    }
  }

  replyText.hidden = false;
  replyText.focus();
  replyText.select();
  replyText.setSelectionRange(0, replyText.value.length);

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    // The selected text stays available for manual copying.
  }

  if (copied) {
    replyText.hidden = true;
    copyButton.focus();
  }
  copyStatus.textContent = copied ? 'Ответ скопирован.' : 'Текст выделен. Скопируй его вручную.';
});
