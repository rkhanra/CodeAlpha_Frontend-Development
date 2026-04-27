const audio = document.getElementById("audio");
const title = document.getElementById("title");
const artist = document.getElementById("artist");
const cover = document.getElementById("cover");
const bg = document.getElementById("bg");

const playBtn = document.getElementById("play");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const shuffleBtn = document.getElementById("shuffle");
const repeatBtn = document.getElementById("repeat");

const progress = document.getElementById("progress");
const progressContainer = document.getElementById("progressContainer");

const currentTimeEl = document.getElementById("currentTime");
const durationEl = document.getElementById("duration");

const volume = document.getElementById("volume");
const fileInput = document.getElementById("fileInput");
const folderInput = document.getElementById("folderInput");
const playlistEl = document.getElementById("playlist");

/*  
   APP STATE
  */
let songs = [];
let currentIndex = 0;
let isShuffle = false;
let isRepeat = false;

const defaultCover =
  "https://via.placeholder.com/400x300?text=No+Cover";

/*  
   INITIAL SETTINGS
  */
volume.value = 0.7;
audio.volume = 0.7;

/*  
   HELPERS
  */
function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return "0:00";

  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);

  return `${min}:${sec < 10 ? "0" + sec : sec}`;
}

function updatePlayButton() {
  playBtn.textContent = audio.paused ? "▶" : "⏸";
}

function safeBackground(image) {
  if (bg) {
    bg.style.backgroundImage = `url(${image})`;
  }
}

/*  
   SONG LOADING
  */
function loadSong(index) {
  const song = songs[index];
  if (!song) return;

  title.textContent = song.title;
  title.title = song.title;

  artist.textContent = song.artist;
  artist.title = song.artist;

  audio.src = song.src;

  const image = song.cover || defaultCover;
  cover.src = image;
  safeBackground(image);

  highlightActiveSong();
}

/*  
   PLAYBACK
  */
function playSong() {
  audio.play().catch(() => {});
  updatePlayButton();
}

function pauseSong() {
  audio.pause();
  updatePlayButton();
}

function togglePlay() {
  audio.paused ? playSong() : pauseSong();
}

/*  
   NAVIGATION
  */
function nextSong() {
  if (!songs.length) return;

  if (isShuffle && songs.length > 1) {
    let next;

    do {
      next = Math.floor(Math.random() * songs.length);
    } while (next === currentIndex);

    currentIndex = next;
  } else {
    currentIndex = (currentIndex + 1) % songs.length;
  }

  loadSong(currentIndex);
  playSong();
}

function prevSong() {
  if (!songs.length) return;

  currentIndex =
    (currentIndex - 1 + songs.length) % songs.length;

  loadSong(currentIndex);
  playSong();
}

/*  
   UI MODES
  */
function toggleShuffle() {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle("active");
}

function toggleRepeat() {
  isRepeat = !isRepeat;
  repeatBtn.classList.toggle("active");
}

/*  
   PROGRESS BAR
  */
function updateProgress() {
  if (!audio.duration) return;

  const percent =
    (audio.currentTime / audio.duration) * 100;

  progress.style.width = `${Math.min(percent, 100)}%`;

  currentTimeEl.textContent = formatTime(
    audio.currentTime
  );

  durationEl.textContent = formatTime(
    audio.duration
  );
}

function seekSong(event) {
  if (!audio.duration) return;

  const width = progressContainer.clientWidth;
  const clickX = event.offsetX;

  audio.currentTime =
    (clickX / width) * audio.duration;
}

/*  
   VOLUME
  */
function updateVolume() {
  audio.volume = parseFloat(volume.value);
}

/*  
   PLAYLIST
  */
function renderPlaylist() {
  playlistEl.innerHTML = "";

  if (!songs.length) {
    playlistEl.innerHTML = "<div>No songs loaded</div>";
    return;
  }

  songs.forEach((song, index) => {
    const item = document.createElement("div");

    item.textContent = song.title;
    item.title = song.title;

    item.addEventListener("click", () => {
      currentIndex = index;
      loadSong(currentIndex);
      playSong();
    });

    playlistEl.appendChild(item);
  });

  highlightActiveSong();
}

function highlightActiveSong() {
  const items =
    playlistEl.querySelectorAll("div");

  items.forEach((item, index) => {
    item.classList.toggle(
      "active-song",
      index === currentIndex
    );
  });
}

/*  
   FILE LOADER
  */
function cleanupOldSongs() {
  songs.forEach(song => {
    if (song.src) {
      URL.revokeObjectURL(song.src);
    }
  });
}

function resetPlayer() {
  pauseSong();
  audio.currentTime = 0;
  audio.src = "";
  progress.style.width = "0%";
  currentTimeEl.textContent = "0:00";
  durationEl.textContent = "0:00";
}

function handleFiles(files) {
  cleanupOldSongs();
  resetPlayer();

  songs = [];
  playlistEl.innerHTML = "Loading...";

  const audioFiles = Array.from(files).filter(file =>
    file.type.startsWith("audio")
  );

  if (!audioFiles.length) {
    playlistEl.innerHTML =
      "<div>No audio files found</div>";
    return;
  }

  let loaded = 0;

  audioFiles.forEach((file, index) => {
    jsmediatags.read(file, {
      onSuccess: tag => {
        let image = defaultCover;

        try {
          if (tag.tags.picture) {
            const data = tag.tags.picture.data;

            let binary = "";

            for (let i = 0; i < data.length; i++) {
              binary += String.fromCharCode(
                data[i]
              );
            }

            image = `data:${tag.tags.picture.format};base64,${btoa(binary)}`;
          }
        } catch {}

        songs[index] = {
          title:
            tag.tags.title ||
            file.name.replace(/\.[^/.]+$/, ""),
          artist:
            tag.tags.artist ||
            "Unknown Artist",
          src: URL.createObjectURL(file),
          cover: image
        };

        loaded++;
        if (loaded === audioFiles.length) {
          finishLoading();
        }
      },

      onError: () => {
        songs[index] = {
          title:
            file.name.replace(/\.[^/.]+$/, ""),
          artist: "Unknown Artist",
          src: URL.createObjectURL(file),
          cover: defaultCover
        };

        loaded++;
        if (loaded === audioFiles.length) {
          finishLoading();
        }
      }
    });
  });
}

function finishLoading() {
  songs = songs.filter(Boolean);

  currentIndex = 0;

  loadSong(currentIndex);
  renderPlaylist();
}

/*  
   EVENTS
  */
playBtn.addEventListener("click", togglePlay);
nextBtn.addEventListener("click", nextSong);
prevBtn.addEventListener("click", prevSong);

shuffleBtn.addEventListener(
  "click",
  toggleShuffle
);

repeatBtn.addEventListener(
  "click",
  toggleRepeat
);

audio.addEventListener(
  "timeupdate",
  updateProgress
);

audio.addEventListener("ended", () => {
  if (isRepeat) {
    audio.currentTime = 0;
    playSong();
  } else {
    nextSong();
  }
});

audio.addEventListener(
  "play",
  updatePlayButton
);

audio.addEventListener(
  "pause",
  updatePlayButton
);

audio.addEventListener("error", () => {
  nextSong();
});

progressContainer.addEventListener(
  "click",
  seekSong
);

volume.addEventListener(
  "input",
  updateVolume
);

volume.addEventListener(
  "change",
  updateVolume
);

fileInput.addEventListener(
  "change",
  e => handleFiles(e.target.files)
);

folderInput.addEventListener(
  "change",
  e => handleFiles(e.target.files)
);

/*  
   KEYBOARD SHORTCUTS
  */
document.addEventListener(
  "keydown",
  e => {
    const active =
      document.activeElement;

    if (
      active &&
      active.tagName === "INPUT" &&
      active.type !== "range"
    ) {
      return;
    }

    if (e.code === "Space") {
      e.preventDefault();
      togglePlay();
    }

    if (e.code === "ArrowRight") {
      nextSong();
    }

    if (e.code === "ArrowLeft") {
      prevSong();
    }
  }
);


window.addEventListener(
  "beforeunload",
  cleanupOldSongs
);