const widgetMuteBtn = document.getElementById("widgetMuteBtn");
const widgetVolume = document.getElementById("widgetVolume");
const audioWidget = document.getElementById("audioWidget");

const songs = {
  "1": "/music/ambiente.mp3",  // ← replace with your actual songs
  "2": "/music/sci-fi.mp3",
  "3": "/music/drift_phonk.mp3"
};

const audio = new Audio();
audio.loop = true;
audio.volume = 0.5;

const muteBtn = document.getElementById("muteBtn");
const volumeSlider = document.getElementById("volumeSlider");
const songSelect = document.getElementById("songSelect");

// load and play selected song
function playSong(id) {
  const src = songs[id];
  if (!src) return;

  audio.src = src;
  audio.play().catch(() => {}); // ← catch autoplay block silently
}

// song switch
songSelect.addEventListener("change", () => {
  playSong(songSelect.value);
});

// volume
volumeSlider.addEventListener("input", () => {
  audio.volume = parseFloat(volumeSlider.value);
  audio.muted = false;
  muteBtn.textContent = "🔊";
});

// mute toggle
muteBtn.addEventListener("click", () => {
  audio.muted = !audio.muted;
  muteBtn.textContent = audio.muted ? "🔇" : "🔊";
});

// sync widget mute with main mute button
widgetMuteBtn.addEventListener("click", () => {
  audio.muted = !audio.muted;
  const icon = audio.muted ? "🔇" : "🔊";
  muteBtn.textContent = icon;
  widgetMuteBtn.textContent = icon;
});

// sync widget volume with main slider
widgetVolume.addEventListener("input", () => {
  audio.volume = parseFloat(widgetVolume.value);
  volumeSlider.value = widgetVolume.value;  // ← keep sliders in sync
  audio.muted = false;
  muteBtn.textContent = "🔊";
  widgetMuteBtn.textContent = "🔊";
});

// also keep main slider synced to widget
volumeSlider.addEventListener("input", () => {
  audio.volume = parseFloat(volumeSlider.value);
  widgetVolume.value = volumeSlider.value;  // ← keep sliders in sync
  audio.muted = false;
  muteBtn.textContent = "🔊";
  widgetMuteBtn.textContent = "🔊";
});

// show widget after login
export function startAudio() {
  playSong(songSelect.value);
  audioWidget.classList.add("visible");  // ← show widget
}

const widgetSongSelect = document.getElementById("widgetSongSelect");

// widget song change
widgetSongSelect.addEventListener("change", () => {
  songSelect.value = widgetSongSelect.value;  // ← keep start screen in sync
  playSong(widgetSongSelect.value);
});

// also keep widget in sync if start screen select changes
songSelect.addEventListener("change", () => {
  widgetSongSelect.value = songSelect.value;
  playSong(songSelect.value);
});