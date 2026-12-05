// Historitas — graba con MediaRecorder y guarda en GitHub vía API.
// Los textos visibles salen de HistoritasI18n (lang.js): siguen el idioma
// guardado en este navegador (portugués por defecto en esta página).
// El token de GitHub queda guardado SÓ en este navegador (localStorage,
// clave historias_github_token) y solo se envía a api.github.com. Nunca
// va en el código ni en el repositorio.
(function () {
  var I18N = window.HistoritasI18n;
  function t(key, vars) { return I18N ? I18N.t(key, vars) : key; }

  var OWNER = "Darkryng";
  var REPO = "darkryng.github.io";
  var BRANCH = "main";
  var TOKEN_KEY = "historias_github_token";
  var API = "https://api.github.com/repos/" + OWNER + "/" + REPO + "/contents/";

  var titleInput = document.getElementById("story-title");
  var fileInput = document.getElementById("file-input");
  var btnStart = document.getElementById("btn-start");
  var btnStop = document.getElementById("btn-stop");
  var btnSave = document.getElementById("btn-save");
  var recordTimerEl = document.getElementById("record-timer");
  var recordStatusEl = document.getElementById("record-status");
  var previewBox = document.getElementById("preview-box");
  var previewName = document.getElementById("preview-name");
  var previewAudio = document.getElementById("preview-audio");
  var saveStatus = document.getElementById("save-status");
  var saveError = document.getElementById("save-error");
  var savedListEl = document.getElementById("saved-list");
  var savedStatusEl = document.getElementById("saved-status");
  var savedErrorEl = document.getElementById("saved-error");
  var deleting = false;
  var tokenInput = document.getElementById("token-input");
  var tokenForm = document.getElementById("token-form");
  var tokenSaved = document.getElementById("token-saved");
  var tokenError = document.getElementById("token-error");

  var mediaRecorder = null;
  var mediaStream = null;
  var chunks = [];
  var recordedBlob = null;
  var recordedExt = "webm";
  var uploadedFile = null;
  var recordStartTime = 0;
  var recordInterval = null;
  var saving = false;
  var recording = false;

  function getToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ""; } catch (e) { return ""; }
  }

  function refreshTokenUI() {
    var has = !!getToken();
    tokenForm.hidden = has;
    tokenSaved.hidden = !has;
  }

  function showTokenError(msg) {
    tokenError.textContent = msg;
    tokenError.hidden = false;
  }

  document.getElementById("token-save").addEventListener("click", function () {
    var token = tokenInput.value.trim();
    if (!token) {
      showTokenError(t("token_err_empty"));
      return;
    }
    if (token.indexOf("github_pat_") !== 0 && token.indexOf("ghp_") !== 0) {
      showTokenError(t("token_err_format"));
      return;
    }
    try { localStorage.setItem(TOKEN_KEY, token); } catch (e) {}
    tokenInput.value = "";
    tokenError.hidden = true;
    refreshTokenUI();
    renderSavedList();
  });

  document.getElementById("token-remove").addEventListener("click", function () {
    try { localStorage.removeItem(TOKEN_KEY); } catch (e) {}
    refreshTokenUI();
    renderSavedList();
    tokenInput.focus();
  });

  function hasAudio() {
    return !!recordedBlob || !!uploadedFile;
  }

  function updateSaveButton() {
    var ok = titleInput.value.trim().length > 0 && hasAudio() && !saving;
    btnSave.disabled = !ok;
  }

  function formatTimer(ms) {
    var total = Math.floor(ms / 1000);
    var m = Math.floor(total / 60);
    var s = total % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  function setPreview(blob, name) {
    var url = URL.createObjectURL(blob);
    previewAudio.src = url;
    previewName.textContent = name;
    previewBox.hidden = false;
  }

  function renderRecordStatus() {
    if (recording) recordStatusEl.textContent = t("record_recording");
    else if (hasAudio()) recordStatusEl.textContent = t("record_done");
    else recordStatusEl.textContent = t("record_ready");
  }

  document.addEventListener("historitas-lang-change", function () {
    // Textos estáticos ya los actualiza lang.js; los dinámicos, aquí.
    if (!saving) renderRecordStatus();
    if (!deleting) renderSavedList();
  });

  titleInput.addEventListener("input", updateSaveButton);

  fileInput.addEventListener("change", function () {
    var file = fileInput.files && fileInput.files[0];
    if (!file) return;
    uploadedFile = file;
    recordedBlob = null;
    recordStatusEl.textContent = t("file_chosen") + file.name;
    setPreview(file, file.name);
    updateSaveButton();
  });

  btnStart.addEventListener("click", function () {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      recordStatusEl.textContent = t("record_no_mic");
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(function (stream) {
        mediaStream = stream;
        chunks = [];
        var mimeType = "";
        if (window.MediaRecorder && MediaRecorder.isTypeSupported("audio/webm")) mimeType = "audio/webm";
        else if (window.MediaRecorder && MediaRecorder.isTypeSupported("audio/mp4")) mimeType = "audio/mp4";
        recordedExt = mimeType.indexOf("mp4") !== -1 ? "m4a" : "webm";
        mediaRecorder = mimeType ? new MediaRecorder(stream, { mimeType: mimeType }) : new MediaRecorder(stream);
        mediaRecorder.ondataavailable = function (e) {
          if (e.data && e.data.size) chunks.push(e.data);
        };
        mediaRecorder.onstop = function () {
          if (mediaStream) {
            mediaStream.getTracks().forEach(function (t) { t.stop(); });
            mediaStream = null;
          }
          recordedBlob = new Blob(chunks, { type: mediaRecorder.mimeType || "audio/webm" });
          uploadedFile = null;
          fileInput.value = "";
          recording = false;
          renderRecordStatus();
          setPreview(recordedBlob, t("preview_recording") + formatTimer(Date.now() - recordStartTime) + ")");
          updateSaveButton();
        };
        mediaRecorder.start();
        recordStartTime = Date.now();
        recording = true;
        recordTimerEl.textContent = "00:00";
        recordInterval = setInterval(function () {
          recordTimerEl.textContent = formatTimer(Date.now() - recordStartTime);
        }, 500);
        renderRecordStatus();
        btnStart.disabled = true;
        btnStop.disabled = false;
      })
      .catch(function (err) {
        recordStatusEl.textContent = t("record_mic_denied");
        showSaveError(t("mic_error_prefix") + (err && err.message ? err.message : err));
      });
  });

  btnStop.addEventListener("click", function () {
    if (recordInterval) { clearInterval(recordInterval); recordInterval = null; }
    if (mediaRecorder && mediaRecorder.state !== "inactive") mediaRecorder.stop();
    btnStart.disabled = false;
    btnStop.disabled = true;
  });

  function showSaveError(msg) {
    saveError.textContent = msg;
    saveError.hidden = false;
  }

  function slugify(text) {
    return text
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "historia";
  }

  function blobToBase64(blob) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var dataUrl = String(reader.result || "");
        resolve(dataUrl.split(",")[1] || "");
      };
      reader.onerror = function () { reject(new Error(t("save_err_read_audio"))); };
      reader.readAsDataURL(blob);
    });
  }

  function githubFetch(path, token, options) {
    options = options || {};
    options.headers = {
      "Accept": "application/vnd.github+json",
      "Authorization": "Bearer " + token,
      "X-GitHub-Api-Version": "2022-11-28"
    };
    return fetch(API + path, options);
  }

  btnSave.addEventListener("click", function () {
    if (saving) return;
    var title = titleInput.value.trim();
    if (!title) { showSaveError(t("save_err_title")); return; }
    if (!hasAudio()) { showSaveError(t("save_err_audio")); return; }
    var token = getToken();
    if (!token) {
      showSaveError(t("save_err_token"));
      document.getElementById("token-card").scrollIntoView({ behavior: "smooth" });
      return;
    }

    saving = true;
    updateSaveButton();
    saveError.hidden = true;

    var blob = uploadedFile || recordedBlob;
    var ext = "webm";
    if (uploadedFile) {
      var parts = (uploadedFile.name || "").split(".");
      ext = parts.length > 1 ? parts.pop().toLowerCase() : "webm";
      if (["mp3", "m4a", "webm", "wav", "ogg"].indexOf(ext) === -1) ext = "webm";
    } else {
      ext = recordedExt;
    }
    var today = new Date().toISOString().slice(0, 10);
    var filename = Date.now() + "-" + slugify(title) + "." + ext;
    var filePath = "audios/" + filename;

    saveStatus.textContent = t("save_uploading");
    blobToBase64(blob)
      .then(function (base64) {
        return githubFetch(encodeURIComponent("audios/" + filename).replace(/%2F/g, "/"), token, {
          method: "PUT",
          body: JSON.stringify({
            message: "Adiciona história: " + title,
            content: base64,
            branch: BRANCH
          })
        }).then(function (res) {
          if (res.status === 401 || res.status === 403) throw new Error(t("save_err_token_perm"));
          if (!res.ok) throw new Error(t("save_err_upload", { s: res.status }));
          return res.json();
        });
      })
      .then(function () {
        saveStatus.textContent = t("save_updating");
        return githubFetch("stories.json", token, { method: "GET" });
      })
      .then(function (res) {
        if (res.status === 404) return { sha: null, stories: [] };
        if (!res.ok) throw new Error(t("save_err_read_list", { s: res.status }));
        return res.json().then(function (data) {
          var text = "";
          try { text = atob(String(data.content || "").replace(/\n/g, "")); } catch (e) { text = '{"stories":[]}'; }
          var parsed = JSON.parse(text || '{"stories":[]}');
          return { sha: data.sha, stories: parsed.stories || [] };
        });
      })
      .then(function (current) {
        var stories = current.stories.slice();
        stories.push({ title: title, file: filePath, date: today });
        var newContent = JSON.stringify({ stories: stories }, null, 2) + "\n";
        var body = { message: "Adiciona história: " + title, content: btoa(unescape(encodeURIComponent(newContent))), branch: BRANCH };
        if (current.sha) body.sha = current.sha;
        return githubFetch("stories.json", token, { method: "PUT", body: JSON.stringify(body) })
          .then(function (res) {
            if (res.status === 401 || res.status === 403) throw new Error(t("save_err_token_perm_list"));
            if (!res.ok) throw new Error(t("save_err_update_list", { s: res.status }));
            return res.json();
          });
      })
      .then(function () {
        saveStatus.textContent = t("save_success");
        titleInput.value = "";
        fileInput.value = "";
        recordedBlob = null;
        uploadedFile = null;
        previewBox.hidden = true;
        previewAudio.removeAttribute("src");
        recordTimerEl.textContent = "00:00";
        recordStatusEl.textContent = t("record_next");
        saving = false;
        updateSaveButton();
        renderSavedList();
      })
      .catch(function (err) {
        saving = false;
        updateSaveButton();
        saveStatus.textContent = "";
        showSaveError(err && err.message ? err.message : t("save_err_generic"));
      });
  });

  // --- Histórias salvas: lista + excluir (só nesta página) ---
  // A lista vem do stories.json público; excluir precisa do token, usa
  // a mesma API do salvar e apaga a entrada da lista E o áudio.
  function apiPath(path) {
    return encodeURIComponent(path).replace(/%2F/g, "/");
  }

  function showSavedError(msg) {
    savedErrorEl.textContent = msg;
    savedErrorEl.hidden = false;
  }

  function renderSavedList() {
    if (!savedListEl || !savedStatusEl) return;
    savedErrorEl.hidden = true;
    savedListEl.hidden = true;
    savedListEl.innerHTML = "";
    var token = getToken();
    if (!token) {
      savedStatusEl.textContent = t("saved_need_token");
      return;
    }
    savedStatusEl.textContent = t("saved_loading");
    // Lista lida pela API do GitHub (mesmo fluxo do salvar), com o
    // token: reflete o repositório na hora, sem esperar o Pages atualizar.
    githubFetch("stories.json", token, { method: "GET" })
      .then(function (res) {
        if (res.status === 404) return [];
        if (!res.ok) throw new Error(t("saved_err_list", { s: res.status }));
        return res.json().then(function (data) {
          var text = "";
          try { text = atob(String(data.content || "").replace(/\n/g, "")); } catch (e) { text = '{"stories":[]}'; }
          var parsed = JSON.parse(text || '{"stories":[]}');
          return parsed.stories || [];
        });
      })
      .then(function (stories) {
        if (!stories.length) {
          savedStatusEl.textContent = t("saved_empty");
          return;
        }
        savedStatusEl.textContent = "";
        stories.forEach(function (story) {
          var li = document.createElement("li");
          var titleSpan = document.createElement("span");
          titleSpan.className = "saved-title";
          titleSpan.textContent = story.title || story.file || "?";
          li.appendChild(titleSpan);
          if (story.date) {
            var dateSpan = document.createElement("span");
            dateSpan.className = "saved-date";
            dateSpan.textContent = story.date;
            li.appendChild(dateSpan);
          }
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "delete-btn";
          btn.textContent = t("delete_btn");
          btn.addEventListener("click", function () { deleteStory(story); });
          li.appendChild(btn);
          savedListEl.appendChild(li);
        });
        savedListEl.hidden = false;
      })
      .catch(function (err) {
        savedStatusEl.textContent = "";
        showSavedError(err && err.message ? err.message : t("delete_err"));
      });
  }

  function deleteStory(story) {
    if (deleting) return;
    var title = story.title || story.file || "?";
    if (!window.confirm(t("delete_confirm", { title: title }))) return;
    var token = getToken();
    if (!token) {
      showSavedError(t("delete_err_token"));
      document.getElementById("token-card").scrollIntoView({ behavior: "smooth" });
      return;
    }
    deleting = true;
    // Se a lista for atualizada mas o áudio não for apagado, isso
    // vira um estado parcial (e não um erro total): a história já
    // saiu da lista, só o arquivo ficou para trás.
    var audioFailed = false;
    savedErrorEl.hidden = true;
    savedStatusEl.textContent = t("delete_deleting", { title: title });
    // 1) Lê a lista atual (com o sha) para remover só esta entrada.
    githubFetch("stories.json", token, { method: "GET" })
      .then(function (res) {
        if (res.status === 404) throw new Error(t("delete_err"));
        if (!res.ok) throw new Error(t("saved_err_list", { s: res.status }));
        return res.json().then(function (data) {
          var text = "";
          try { text = atob(String(data.content || "").replace(/\n/g, "")); } catch (e) { text = '{"stories":[]}'; }
          var parsed = JSON.parse(text || '{"stories":[]}');
          return { sha: data.sha, stories: parsed.stories || [] };
        });
      })
      .then(function (current) {
        var remaining = current.stories.filter(function (s) { return s.file !== story.file; });
        var newContent = JSON.stringify({ stories: remaining }, null, 2) + "\n";
        var body = { message: "Exclui história: " + title, content: btoa(unescape(encodeURIComponent(newContent))), branch: BRANCH };
        if (current.sha) body.sha = current.sha;
        // 2) Atualiza a lista sem esta história.
        return githubFetch("stories.json", token, { method: "PUT", body: JSON.stringify(body) })
          .then(function (res) {
            if (res.status === 401 || res.status === 403) throw new Error(t("delete_err_token"));
            if (!res.ok) throw new Error(t("delete_err"));
            return res.json();
          });
      })
      .then(function () {
        // 3) Apaga o áudio do repositório (se já não existir, segue em frente).
        // Erro aqui não desfaz a lista já atualizada: marca parcial.
        if (!story.file) return null;
        return githubFetch(apiPath(story.file), token, { method: "GET" })
          .then(function (res) {
            if (res.status === 404) return null;
            if (!res.ok) throw new Error(t("delete_err"));
            return res.json();
          })
          .then(function (data) {
            if (!data) return null;
            return githubFetch(apiPath(story.file), token, {
              method: "DELETE",
              body: JSON.stringify({ message: "Exclui áudio: " + title, sha: data.sha, branch: BRANCH })
            }).then(function (res) {
              if (res.status === 404) return null;
              if (!res.ok) throw new Error(t("delete_err"));
              return res.json();
            });
          })
          .catch(function () {
            audioFailed = true;
            return null;
          });
      })
      .then(function () {
        deleting = false;
        savedStatusEl.textContent = audioFailed ? t("delete_partial") : t("delete_done");
        renderSavedList();
      })
      .catch(function (err) {
        deleting = false;
        savedStatusEl.textContent = "";
        showSavedError(err && err.message ? err.message : t("delete_err"));
      });
  }

  refreshTokenUI();
  updateSaveButton();
  renderSavedList();
})();
