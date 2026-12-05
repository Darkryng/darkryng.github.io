// Historitas — idioma y tema, guardados por dispositivo / navegador.
// Idioma: localStorage "historias_lang" ("es" o "pt").
// Si no hay elección guardada: la puerta (index) y la página de Meli
// (escuchar) usan español; la página de Gabriel (gravar) usa portugués,
// según data-default-lang en <html>. Cuando el usuario cambia el idioma
// con el selector, esa elección se guarda y manda en todas las páginas.
// Tema: localStorage "historias_theme" ("day" por defecto, o "night").
// Nada de esto se guarda en el repositorio ni se comparte entre
// dispositivos: el teléfono de Meli puede quedarse en español y el
// de Gabriel en portugués, cada uno con su última elección.
(function () {
  var LANG_KEY = "historias_lang";
  var THEME_KEY = "historias_theme";

  var STRINGS = {
    es: {
      page_title_gate: "Historitas",
      page_title_listen: "Historitas — para Meli",
      page_title_record: "Historitas — grabar",
      gate_subtitle_html: "Cuentos para dormir, grabados por Gabriel<br>para Meli, con cariño.",
      gate_note: "¿Quién eres?",
      footer: "Con cariño, Gabriel.",
      modal_meli_title: "Hola, Meli",
      modal_meli_text: "Escribe tu contraseña para escuchar los cuentos.",
      modal_gabriel_title: "Hola, Gabriel",
      modal_gabriel_text: "Escribe tu contraseña para grabar un cuento.",
      modal_label: "Contraseña",
      modal_placeholder: "Tu contraseña",
      modal_error: "Contraseña incorrecta, inténtalo de nuevo",
      modal_submit: "Entrar",
      modal_cancel: "Volver",
      theme_to_night: "Cambiar a modo nocturno",
      theme_to_day: "Cambiar a modo de día",
      theme_night: "Noche",
      theme_day: "Día",
      listen_subtitle_html: "Cuentos para dormir, grabados por Gabriel<br>para ti, con cariño.",
      empty_title: "Aún no hay ningún cuento",
      empty_text_html: "Gabriel va a grabar el primero pronto.<br>Vuelve por aquí cuando vayas a dormir.",
      now_playing: "🎧 Sonando ahora",
      progress_aria: "Progreso del cuento",
      rewind_aria: "Retroceder 15 segundos",
      forward_aria: "Adelantar 15 segundos",
      play_aria: "Reproducir o pausar",
      timer_title: "😴 Temporizador para dormir",
      timer_off_btn: "Apagar",
      timer_off: "Temporizador apagado.",
      timer_set: "El audio se detendrá en {m} min.",
      timer_done: "Temporizador apagado — hora de dormir.",
      record_subtitle_html: "Graba un cuento con cariño.<br>Cuando lo guardes, ya aparece en la página de Meli.",
      link_meli: "💤 Ver la página de Meli",
      link_gabriel: "🎙️ Volver a mi página",
      token_title: "🔑 Acceso a GitHub",
      token_status: "Para guardar en el repositorio, el sitio necesita un token de GitHub, guardado solo en este navegador.",
      token_step1_html: "Abre <a href=\"https://github.com/settings/tokens?type=beta\" target=\"_blank\" rel=\"noopener\">github.com/settings/tokens?type=beta</a>",
      token_step2: "Pulsa Generate new token (token de acceso detallado / fine-grained).",
      token_step3: "En Repository access, elige Only select repositories y marca darkryng.github.io.",
      token_step4: "En Permissions → Repository permissions → Contents, elige Read and write.",
      token_step5: "Genera el token, cópialo y pégalo abajo. Queda guardado solo en este navegador y nunca se envía a ningún lugar excepto api.github.com.",
      token_label: "Token de GitHub (empieza con github_pat_…)",
      token_save: "Guardar token en este navegador",
      token_saved: "Token guardado en este navegador.",
      token_remove: "Cambiar / quitar token",
      token_err_empty: "Pega el token de GitHub antes de guardar.",
      token_err_format: "Ese token no parece un token de GitHub. Debe empezar con github_pat_…",
      record_title: "🎙️ Nuevo cuento",
      title_label: "Título del cuento",
      title_placeholder: "Ej.: El cuento de la luna dormilona",
      record_ready: "Listo para grabar.",
      record_start: "🎙️ Empezar a grabar",
      record_stop: "Parar",
      record_recording: "Grabando… cuenta el cuento con cariño.",
      record_done: "Grabación lista. Escucha la vista previa abajo.",
      record_next: "Listo para grabar el próximo.",
      record_no_mic: "Este navegador no permite grabar audio. Usa Chrome en el celular.",
      record_mic_denied: "No pude acceder al micrófono. Permite el acceso en la configuración del navegador e inténtalo de nuevo.",
      mic_error_prefix: "Micrófono no disponible: ",
      mic_note: "Permite el acceso al micrófono cuando el navegador lo pida.",
      divider_or: "o",
      file_label: "Elegir un archivo de audio listo (.mp3, .m4a, .webm)",
      preview_label: "Escucha:",
      file_chosen: "Archivo elegido: ",
      preview_recording: "Grabación (",
      save_btn: "💾 Guardar cuento",
      how_title: "Cómo funciona",
      how_step1: "Graba o elige un audio y ponle un título.",
      how_step2: "Pulsa Guardar cuento.",
      how_step3_html: "El sitio envía el audio a la carpeta <code>audios/</code> del repositorio <code>darkryng.github.io</code> y actualiza <code>stories.json</code>.",
      how_step4: "En unos minutos, el cuento aparece en la página de Meli.",
      tip: "El nombre del archivo no puede tener espacios ni tildes: el sitio crea el nombre solo, a partir del título.",
      save_err_title: "Pon el título del cuento antes de guardar.",
      save_err_audio: "Graba el cuento o elige un archivo de audio antes de guardar.",
      save_err_token: "Falta el token de GitHub. Pega el token en la sección “Acceso a GitHub” de arriba e inténtalo de nuevo.",
      save_uploading: "Enviando audio…",
      save_updating: "Actualizando la lista de cuentos…",
      save_success: "Cuento guardado. Ya aparece en la página de Meli (puede tardar unos minutos en actualizarse).",
      save_err_upload: "No pude enviar el audio (error {s}). Revisa la conexión e inténtalo de nuevo.",
      save_err_token_perm: "Token inválido o sin permiso. Revisa el token: necesita acceso al repositorio darkryng.github.io y permiso Contents (lectura y escritura).",
      save_err_read_list: "No pude leer el stories.json (error {s}).",
      save_err_update_list: "El audio se envió, pero no pude actualizar la lista (error {s}). Intenta guardar de nuevo.",
      save_err_token_perm_list: "Token inválido o sin permiso para actualizar la lista.",
      save_err_read_audio: "No pude leer el audio.",
      save_err_generic: "Error al guardar. Revisa la conexión e inténtalo de nuevo.",
      saved_title: "🗑️ Cuentos guardados",
      saved_empty: "Aún no hay ningún cuento guardado.",
      saved_loading: "Cargando cuentos…",
      saved_need_token: "Guarda tu token de GitHub arriba para ver y borrar cuentos.",
      saved_err_list: "No pude cargar la lista de cuentos (error {s}).",
      delete_btn: "Excluir",
      delete_confirm: "¿Borrar “{title}”? Se elimina de la lista y el audio se borra del repositorio. No se puede deshacer.",
      delete_deleting: "Borrando “{title}”…",
      delete_done: "Cuento borrado. Ya no aparece en la página de Meli (puede tardar unos minutos en actualizarse).",
      delete_partial: "El cuento salió de la lista, pero no pude borrar el audio del repositorio. Inténtalo de nuevo más tarde.",
      delete_err: "No pude borrar el cuento. Revisa la conexión e inténtalo de nuevo.",
      delete_err_token: "Falta el token de GitHub. Pega el token en la sección “Acceso a GitHub” de arriba e inténtalo de nuevo."
    },
    pt: {
      page_title_gate: "Historitas",
      page_title_listen: "Historitas — para a Meli",
      page_title_record: "Historitas — gravar",
      gate_subtitle_html: "Histórias de ninar, gravadas pelo Gabriel<br>para a Meli, com carinho.",
      gate_note: "Quem é você?",
      footer: "Com carinho, Gabriel.",
      modal_meli_title: "Oi, Meli",
      modal_meli_text: "Digite sua senha para ouvir as histórias.",
      modal_gabriel_title: "Oi, Gabriel",
      modal_gabriel_text: "Digite sua senha para gravar uma história.",
      modal_label: "Senha",
      modal_placeholder: "Sua senha",
      modal_error: "Senha incorreta, tente de novo",
      modal_submit: "Entrar",
      modal_cancel: "Voltar",
      theme_to_night: "Mudar para o modo noturno",
      theme_to_day: "Mudar para o modo diurno",
      theme_night: "Noite",
      theme_day: "Dia",
      listen_subtitle_html: "Histórias de ninar, gravadas pelo Gabriel<br>para você, com carinho.",
      empty_title: "Ainda não há nenhuma história",
      empty_text_html: "O Gabriel vai gravar a primeira em breve.<br>Volte aqui quando for dormir.",
      now_playing: "🎧 Tocando agora",
      progress_aria: "Progresso da história",
      rewind_aria: "Voltar 15 segundos",
      forward_aria: "Avançar 15 segundos",
      play_aria: "Tocar ou pausar",
      timer_title: "😴 Temporizador para dormir",
      timer_off_btn: "Desligar",
      timer_off: "Temporizador desligado.",
      timer_set: "O áudio vai parar em {m} min.",
      timer_done: "Temporizador desligado — hora de dormir.",
      record_subtitle_html: "Grave uma história com carinho.<br>Quando salvar, ela já aparece na página da Meli.",
      link_meli: "💤 Ver a página da Meli",
      link_gabriel: "🎙️ Voltar para minha página",
      token_title: "🔑 Acesso ao GitHub",
      token_status: "Para salvar no repositório, o site precisa de um token do GitHub, guardado só neste navegador.",
      token_step1_html: "Abra <a href=\"https://github.com/settings/tokens?type=beta\" target=\"_blank\" rel=\"noopener\">github.com/settings/tokens?type=beta</a>",
      token_step2: "Clique em Generate new token (token fine-grained).",
      token_step3: "Em Repository access, escolha Only select repositories e marque darkryng.github.io.",
      token_step4: "Em Permissions → Repository permissions → Contents, escolha Read and write.",
      token_step5: "Gere o token, copie e cole abaixo. Ele fica guardado só neste navegador, e nunca é enviado para outro lugar além do api.github.com.",
      token_label: "Token do GitHub (começa com github_pat_…)",
      token_save: "Salvar token neste navegador",
      token_saved: "Token salvo neste navegador.",
      token_remove: "Trocar / remover token",
      token_err_empty: "Cole o token do GitHub antes de salvar.",
      token_err_format: "Esse token não parece um token do GitHub. Ele deve começar com github_pat_…",
      record_title: "🎙️ Nova história",
      title_label: "Título da história",
      title_placeholder: "Ex.: A história da lua sonolenta",
      record_ready: "Pronto para gravar.",
      record_start: "🎙️ Começar a gravar",
      record_stop: "Parar",
      record_recording: "Gravando… conte a história com carinho.",
      record_done: "Gravação pronta. Ouça a prévia abaixo.",
      record_next: "Pronto para gravar a próxima.",
      record_no_mic: "Este navegador não permite gravar áudio. Use o Chrome no celular.",
      record_mic_denied: "Não consegui acessar o microfone. Permita o acesso ao microfone nas configurações do navegador e tente de novo.",
      mic_error_prefix: "Microfone negado ou indisponível: ",
      mic_note: "Permita o acesso ao microfone quando o navegador pedir.",
      divider_or: "ou",
      file_label: "Escolher um arquivo de áudio pronto (.mp3, .m4a, .webm)",
      preview_label: "Prévia:",
      file_chosen: "Arquivo escolhido: ",
      preview_recording: "Gravação (",
      save_btn: "💾 Salvar história",
      how_title: "Como funciona",
      how_step1: "Grave ou escolha um áudio e coloque o título.",
      how_step2: "Clique em Salvar história.",
      how_step3_html: "O site envia o áudio para a pasta <code>audios/</code> do repositório <code>darkryng.github.io</code> e atualiza o <code>stories.json</code>.",
      how_step4: "Em alguns minutos, a história aparece na página da Meli.",
      tip: "O nome do arquivo não pode ter espaços nem acentos — o site cria o nome sozinho a partir do título.",
      save_err_title: "Coloque o título da história antes de salvar.",
      save_err_audio: "Grave a história ou escolha um arquivo de áudio antes de salvar.",
      save_err_token: "Falta o token do GitHub. Cole o token na seção “Acesso ao GitHub” acima e tente de novo.",
      save_uploading: "Enviando áudio…",
      save_updating: "Atualizando lista de histórias…",
      save_success: "História salva! Ela já aparece na página da Meli (pode levar alguns minutos para o site atualizar).",
      save_err_upload: "Não consegui enviar o áudio (erro {s}). Verifique a conexão e tente de novo.",
      save_err_token_perm: "Token inválido ou sem permissão. Confira o token: ele precisa ter acesso ao repositório darkryng.github.io e permissão Contents (leitura e escrita).",
      save_err_read_list: "Não consegui ler o stories.json (erro {s}).",
      save_err_update_list: "O áudio foi enviado, mas não consegui atualizar a lista (erro {s}). Tente salvar de novo.",
      save_err_token_perm_list: "Token inválido ou sem permissão para atualizar a lista.",
      save_err_read_audio: "Não consegui ler o áudio.",
      save_err_generic: "Erro ao salvar. Verifique a conexão e tente de novo.",
      saved_title: "🗑️ Histórias salvas",
      saved_empty: "Ainda não há nenhuma história salva.",
      saved_loading: "Carregando histórias…",
      saved_need_token: "Salve seu token do GitHub acima para ver e excluir histórias.",
      saved_err_list: "Não consegui carregar a lista de histórias (erro {s}).",
      delete_btn: "Excluir",
      delete_confirm: "Excluir “{title}”? Ela sai da lista e o áudio é apagado do repositório. Não dá para desfazer.",
      delete_deleting: "Excluindo “{title}”…",
      delete_done: "História excluída. Ela já não aparece na página da Meli (pode levar alguns minutos para o site atualizar).",
      delete_partial: "A história saiu da lista, mas não consegui apagar o áudio do repositório. Tente de novo mais tarde.",
      delete_err: "Não consegui excluir a história. Verifique a conexão e tente de novo.",
      delete_err_token: "Falta o token do GitHub. Cole o token na seção “Acesso ao GitHub” acima e tente de novo."
    }
  };

  function pageDefaultLang() {
    var d = document.documentElement.getAttribute("data-default-lang");
    return d === "pt" ? "pt" : "es";
  }

  function getLang() {
    try {
      var v = localStorage.getItem(LANG_KEY);
      if (v === "pt" || v === "es") return v;
    } catch (e) {}
    return pageDefaultLang();
  }

  function getTheme() {
    try {
      var v = localStorage.getItem(THEME_KEY);
      if (v === "night" || v === "day") return v;
    } catch (e) {}
    return "day";
  }

  function t(key, vars) {
    var lang = getLang();
    var s = (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.es[key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.split("{" + k + "}").join(String(vars[k]));
      });
    }
    return s;
  }

  // Existe tradução real para esta chave? Sem ela, o applyLang mantém
  // o texto que já está no HTML em vez de escrever a chave crua
  // ("link_gabriel") na tela — o que aconteceu quando um JS velho
  // em cache encontrou um HTML novo com uma chave que ele não conhecia.
  function hasString(key) {
    var lang = getLang();
    return !!((STRINGS[lang] && STRINGS[lang][key]) || STRINGS.es[key]);
  }

  function applyTheme() {
    var theme = getTheme();
    var isNight = theme === "night";
    document.documentElement.setAttribute("data-theme", theme);
    var btn = document.getElementById("theme-toggle");
    if (btn) {
      // Interruptor iOS: botão à esquerda = dia, à direita = noite.
      btn.classList.toggle("is-on", isNight);
      btn.setAttribute("aria-checked", isNight ? "true" : "false");
      btn.setAttribute("aria-label", isNight ? t("theme_to_day") : t("theme_to_night"));
    }
    document.querySelectorAll("[data-flag-theme]").forEach(function (flag) {
      var active = flag.getAttribute("data-flag-theme") === theme;
      flag.classList.toggle("active", active);
    });
  }

  function applyLang() {
    var lang = getLang();
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "es";
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (hasString(key)) el.textContent = t(key);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-placeholder");
      if (hasString(key)) el.setAttribute("placeholder", t(key));
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-aria");
      if (hasString(key)) el.setAttribute("aria-label", t(key));
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-html");
      if (hasString(key)) el.innerHTML = t(key);
    });
    // Interruptor de idioma estilo iOS: 🇬🇹 à esquerda = espanhol,
    // 🇧🇷 à direita = português. O botão desliza; não há mais ✓.
    var langToggle = document.getElementById("lang-toggle");
    if (langToggle) {
      langToggle.classList.toggle("is-on", lang === "pt");
      langToggle.setAttribute("aria-checked", lang === "pt" ? "true" : "false");
    }
    document.querySelectorAll("[data-flag-lang]").forEach(function (flag) {
      var active = flag.getAttribute("data-flag-lang") === lang;
      flag.classList.toggle("active", active);
    });
    applyTheme();
    document.dispatchEvent(new CustomEvent("historitas-lang-change", { detail: { lang: lang } }));
  }

  function setLang(lang) {
    if (lang !== "es" && lang !== "pt") return;
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    applyLang();
  }

  function setTheme(theme) {
    if (theme !== "day" && theme !== "night") return;
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    applyTheme();
  }

  // Aplicar tema e idioma no <html> imediatamente (o script vai no <head>),
  // antes de pintar a página, para não piscar no idioma/tema errado.
  document.documentElement.setAttribute("data-theme", getTheme());
  document.documentElement.lang = getLang() === "pt" ? "pt-BR" : "es";

  function wire() {
    var langToggle = document.getElementById("lang-toggle");
    if (langToggle) {
      // Tocar no interruptor alterna o idioma; tocar numa bandeira
      // escolhe direto aquele idioma (🇬🇹 = espanhol, 🇧🇷 = português).
      langToggle.addEventListener("click", function () {
        setLang(getLang() === "pt" ? "es" : "pt");
      });
    }
    document.querySelectorAll("[data-flag-lang]").forEach(function (flag) {
      flag.addEventListener("click", function () { setLang(flag.getAttribute("data-flag-lang")); });
    });
    var themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      // Tocar no interruptor alterna dia/noite; tocar no sol ou na lua
      // escolhe direto (☀️ = dia, 🌙 = noite).
      themeBtn.addEventListener("click", function () {
        setTheme(getTheme() === "night" ? "day" : "night");
      });
    }
    document.querySelectorAll("[data-flag-theme]").forEach(function (flag) {
      flag.addEventListener("click", function () { setTheme(flag.getAttribute("data-flag-theme")); });
    });
    applyLang();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wire);
  } else {
    wire();
  }

  window.HistoritasI18n = {
    getLang: getLang,
    setLang: setLang,
    t: t,
    getTheme: getTheme,
    setTheme: setTheme,
    applyLang: applyLang
  };
})();
