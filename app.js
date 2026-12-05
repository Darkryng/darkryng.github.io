// Historias para dormir — lee stories.json y reproduce los audios del repositorio.
(function () {
  var audio = document.getElementById("audio");
  var playPauseBtn = document.getElementById("play-pause");
  var progress = document.getElementById("progress");
  var currentTimeEl = document.getElementById("current-time");
  var durationEl = document.getElementById("duration");
  var playerTitle = document.getElementById("player-title");
  var player = document.getElementById("player");
  var listEl = document.getElementById("story-list");
  var emptyState = document.getElementById("empty-state");
  var timerStatus = document.getElementById("timer-status");
  var sleepTimerId = null;

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds == null) return "0:00";
    var m = Math.floor(seconds / 60);
    var s = Math.floor(seconds % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function setPlaying(isPlaying) {
    playPauseBtn.textContent = isPlaying ? "⏸️" : "▶️";
  }

  playPauseBtn.addEventListener("click", function () {
    if (audio.paused) audio.play();
    else audio.pause();
  });
  document.getElementById("rewind").addEventListener("click", function () {
    audio.currentTime = Math.max(0, audio.currentTime - 15);
  });
  document.getElementById("forward").addEventListener("click", function () {
    audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 15);
  });
  audio.addEventListener("play", function () { setPlaying(true); });
  audio.addEventListener("pause", function () { setPlaying(false); });
  audio.addEventListener("ended", function () { setPlaying(false); });
  audio.addEventListener("loadedmetadata", function () {
    durationEl.textContent = formatTime(audio.duration);
    progress.max = audio.duration || 100;
  });
  audio.addEventListener("timeupdate", function () {
    currentTimeEl.textContent = formatTime(audio.currentTime);
    if (audio.duration) progress.value = audio.currentTime;
  });
  progress.addEventListener("input", function () {
    audio.currentTime = parseFloat(progress.value) || 0;
  });

  document.querySelectorAll(".timer-buttons button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".timer-buttons button").forEach(function (b) {
        b.classList.remove("selected");
      });
      btn.classList.add("selected");
      if (sleepTimerId) { clearTimeout(sleepTimerId); sleepTimerId = null; }
      var minutes = parseInt(btn.dataset.minutes, 10);
      if (!minutes) {
        timerStatus.textContent = "Temporizador apagado.";
        return;
      }
      timerStatus.textContent = "El audio se detendrá en " + minutes + " min. Buenas noches 💜";
      sleepTimerId = setTimeout(function () {
        audio.pause();
        timerStatus.textContent = "Temporizador apagado — hora de dormir 😴";
      }, minutes * 60 * 1000);
    });
  });

  fetch("stories.json", { cache: "no-store" })
    .then(function (res) { return res.json(); })
    .then(function (data) {
      var stories = (data && data.stories) || [];
      if (!stories.length) return; // el estado vacío sigue visible
      emptyState.hidden = true;
      listEl.hidden = false;
      player.hidden = false;
      stories.forEach(function (story, index) {
        var li = document.createElement("li");
        var btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = "🌙 " + story.title;
        btn.addEventListener("click", function () {
          listEl.querySelectorAll("button").forEach(function (b) {
            b.classList.remove("playing");
          });
          btn.classList.add("playing");
          playerTitle.textContent = story.title;
          audio.src = story.file;
          audio.play();
          player.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
        li.appendChild(btn);
        listEl.appendChild(li);
        if (index === 0) {
          playerTitle.textContent = story.title;
          audio.src = story.file;
        }
      });
    })
    .catch(function () {
      // Si stories.json no carga, se mantiene el estado vacío.
    });
})();
