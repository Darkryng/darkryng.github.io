// Gravar história — grava com MediaRecorder e salva no GitHub via API.
// O token do GitHub fica guardado SÓ neste navegador (localStorage, chave
// historias_github_token) e só é enviado para api.github.com. Nunca é
// colocado no código, nem no repositório.
(function () {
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
      showTokenError("Cole o token do GitHub antes de salvar.");
      return;
    }
    if (token.indexOf("github_pat_") !== 0 && token.indexOf("ghp_") !== 0) {
      showTokenError("Esse token não parece um token do GitHub. Ele deve começar com github_pat_…");
      return;
    }
    try { localStorage.setItem(TOKEN_KEY, token); } catch (e) {}
    tokenInput.value = "";
    tokenError.hidden = true;
    refreshTokenUI();
  });

  document.getElementById("token-remove").addEventListener("click", function () {
    try { localStorage.removeItem(TOKEN_KEY); } catch (e) {}
    refreshTokenUI();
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

  titleInput.addEventListener("input", updateSaveButton);

  fileInput.addEventListener("change", function () {
    var file = fileInput.files && fileInput.files[0];
    if (!file) return;
    uploadedFile = file;
    recordedBlob = null;
    recordStatusEl.textContent = "Arquivo escolhido: " + file.name;
    setPreview(file, file.name);
    updateSaveButton();
  });

  btnStart.addEventListener("click", function () {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      recordStatusEl.textContent = "Este navegador não permite gravar áudio. Use o Chrome no celular.";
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
          recordStatusEl.textContent = "Gravação pronta. Ouça a prévia abaixo.";
          setPreview(recordedBlob, "Gravação (" + formatTimer(Date.now() - recordStartTime) + ")");
          updateSaveButton();
        };
        mediaRecorder.start();
        recordStartTime = Date.now();
        recordTimerEl.textContent = "00:00";
        recordInterval = setInterval(function () {
          recordTimerEl.textContent = formatTimer(Date.now() - recordStartTime);
        }, 500);
        recordStatusEl.textContent = "Gravando… fale a história com carinho. 🎙️";
        btnStart.disabled = true;
        btnStop.disabled = false;
      })
      .catch(function (err) {
        recordStatusEl.textContent = "Não consegui acessar o microfone. Permita o acesso ao microfone nas configurações do navegador e tente de novo.";
        showSaveError("Microfone negado ou indisponível: " + (err && err.message ? err.message : err));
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
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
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
      reader.onerror = function () { reject(new Error("Não consegui ler o áudio.")); };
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
    if (!title) { showSaveError("Coloque o título da história antes de salvar."); return; }
    if (!hasAudio()) { showSaveError("Grave a história ou escolha um arquivo de áudio antes de salvar."); return; }
    var token = getToken();
    if (!token) {
      showSaveError("Falta o token do GitHub. Cole o token na seção “Acesso ao GitHub” acima e tente de novo.");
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

    saveStatus.textContent = "Enviando áudio…";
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
          if (res.status === 401 || res.status === 403) throw new Error("Token inválido ou sem permissão. Confira o token: ele precisa ter acesso ao repositório darkryng.github.io e permissão Contents (leitura e escrita).");
          if (!res.ok) throw new Error("Não consegui enviar o áudio (erro " + res.status + "). Verifique a conexão e tente de novo.");
          return res.json();
        });
      })
      .then(function () {
        saveStatus.textContent = "Atualizando lista de histórias…";
        return githubFetch("stories.json", token, { method: "GET" });
      })
      .then(function (res) {
        if (res.status === 404) return { sha: null, stories: [] };
        if (!res.ok) throw new Error("Não consegui ler o stories.json (erro " + res.status + ").");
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
            if (res.status === 401 || res.status === 403) throw new Error("Token inválido ou sem permissão para atualizar a lista.");
            if (!res.ok) throw new Error("O áudio foi enviado, mas não consegui atualizar a lista (erro " + res.status + "). Tente salvar de novo.");
            return res.json();
          });
      })
      .then(function () {
        saveStatus.textContent = "✅ História salva! Ela já aparece na página da Meli (pode levar alguns minutos para o site atualizar).";
        titleInput.value = "";
        fileInput.value = "";
        recordedBlob = null;
        uploadedFile = null;
        previewBox.hidden = true;
        previewAudio.removeAttribute("src");
        recordTimerEl.textContent = "00:00";
        recordStatusEl.textContent = "Pronto para gravar a próxima.";
        saving = false;
        updateSaveButton();
      })
      .catch(function (err) {
        saving = false;
        updateSaveButton();
        saveStatus.textContent = "";
        showSaveError(err && err.message ? err.message : "Erro ao salvar. Verifique a conexão e tente de novo.");
      });
  });

  refreshTokenUI();
  updateSaveButton();
})();
