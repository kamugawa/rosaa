const canvas = document.getElementById('stars');
const ctx = canvas.getContext('2d');
const audio = document.getElementById('audio');
const playBtn = document.getElementById('playBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const uploadBtn = document.getElementById('uploadBtn');
const audioFile = document.getElementById('audioFile');
const progressBar = document.querySelector('.progress-bar');
const progressFill = document.querySelector('.progress-fill');
const progressHandle = document.querySelector('.progress-handle');
const currentTimeEl = document.querySelector('.current-time');
const totalTimeEl = document.querySelector('.total-time');
const trackName = document.querySelector('.track-name');
const trackArtist = document.querySelector('.track-artist');
const albumArt = document.querySelector('.album-art');
const musicPlayer = document.querySelector('.music-player');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const stars = [];
const starCount = 200;

class Star {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.radius = Math.random() * 2;
    this.vx = Math.random() * 0.5 - 0.25;
    this.vy = Math.random() * 0.5 - 0.25;
    this.brightness = Math.random();
    this.twinkleSpeed = Math.random() * 0.02 + 0.01;
    this.twinkleDirection = Math.random() > 0.5 ? 1 : -1;
  }

  update() {
    this.brightness += this.twinkleSpeed * this.twinkleDirection;

    if (this.brightness > 1) {
      this.brightness = 1;
      this.twinkleDirection = -1;
    } else if (this.brightness < 0.2) {
      this.brightness = 0.2;
      this.twinkleDirection = 1;
    }
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.brightness;
    ctx.fillStyle = 'white';
    ctx.shadowBlur = 10;
    ctx.shadowColor = 'white';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

for (let i = 0; i < starCount; i++) {
  stars.push(new Star());
}

function animateStars() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  stars.forEach(star => {
    star.update();
    star.draw();
  });

  requestAnimationFrame(animateStars);
}

animateStars();

function createShootingStar() {
  const shootingStarsContainer = document.querySelector('.shooting-stars');
  const star = document.createElement('div');
  star.className = 'shooting-star';
  star.style.left = Math.random() * window.innerWidth + 'px';
  star.style.top = Math.random() * (window.innerHeight / 2) + 'px';

  shootingStarsContainer.appendChild(star);

  setTimeout(() => {
    star.remove();
  }, 3000);
}

setInterval(createShootingStar, 4000);

function createHeart() {
  const heartsContainer = document.querySelector('.hearts-container');
  const heart = document.createElement('div');
  heart.className = 'heart';
  heart.innerHTML = '♥';
  heart.style.left = Math.random() * window.innerWidth + 'px';
  heart.style.fontSize = (Math.random() * 15 + 15) + 'px';
  heart.style.animationDuration = (Math.random() * 4 + 6) + 's';

  heartsContainer.appendChild(heart);

  setTimeout(() => {
    heart.remove();
  }, 10000);
}

setInterval(createHeart, 2000);

window.addEventListener('resize', () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  stars.forEach(star => {
    star.x = Math.random() * canvas.width;
    star.y = Math.random() * canvas.height;
  });
});

let playlist = [];
let currentTrackIndex = 0;

uploadBtn.addEventListener('click', () => {
  audioFile.click();
});

audioFile.addEventListener('change', (e) => {
  const files = Array.from(e.target.files);

  if (files.length > 0) {
    playlist = files;
    currentTrackIndex = 0;
    loadTrack(currentTrackIndex);
  }
});

function loadTrack(index) {
  if (playlist.length === 0) return;

  const file = playlist[index];
  const url = URL.createObjectURL(file);

  audio.src = url;

  const fileName = file.name.replace(/\.[^/.]+$/, '');
  trackName.textContent = fileName;
  trackArtist.textContent = `Faixa ${index + 1} de ${playlist.length}`;

  audio.addEventListener('loadedmetadata', () => {
    totalTimeEl.textContent = formatTime(audio.duration);
  });
}

playBtn.addEventListener('click', () => {
  if (playlist.length === 0) {
    alert('Por favor, adicione uma música primeiro! 🎵');
    return;
  }

  if (audio.paused) {
    audio.play();
    musicPlayer.classList.add('playing');
  } else {
    audio.pause();
    musicPlayer.classList.remove('playing');
  }
});

prevBtn.addEventListener('click', () => {
  if (playlist.length === 0) return;

  currentTrackIndex = (currentTrackIndex - 1 + playlist.length) % playlist.length;
  loadTrack(currentTrackIndex);
  audio.play();
  musicPlayer.classList.add('playing');
});

nextBtn.addEventListener('click', () => {
  if (playlist.length === 0) return;

  currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
  loadTrack(currentTrackIndex);
  audio.play();
  musicPlayer.classList.add('playing');
});

audio.addEventListener('timeupdate', () => {
  if (audio.duration) {
    const progress = (audio.currentTime / audio.duration) * 100;
    progressFill.style.width = progress + '%';
    progressHandle.style.left = progress + '%';
    currentTimeEl.textContent = formatTime(audio.currentTime);
  }
});

audio.addEventListener('ended', () => {
  if (playlist.length > 0) {
    currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
    loadTrack(currentTrackIndex);
    audio.play();
  } else {
    musicPlayer.classList.remove('playing');
  }
});

progressBar.addEventListener('click', (e) => {
  if (audio.duration) {
    const rect = progressBar.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    audio.currentTime = percent * audio.duration;
  }
});

function formatTime(seconds) {
  if (isNaN(seconds)) return '0:00';

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

document.querySelectorAll('.message-card').forEach(card => {
  observer.observe(card);
});

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    createHeart();
  }, 1000);
});
