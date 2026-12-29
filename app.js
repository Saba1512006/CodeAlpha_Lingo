let playback = null;
const deviceOnly = new Set(
  "ak ay bho bm ceb ckb co doi dv ee fy hmn ig ilo kri lg ln lo lus mai mg mn mni-Mtei nso ny ps rw sa sm sn so st ts xh yi yo zu".split(
    " ",
  ),
);
function matchingVoice(lang) {
  if (!lang) return;
  const base = (code) => code.toLowerCase().split(/[-_]/)[0];
  const voices = window.speechSynthesis?.getVoices() || [];
  return (
    voices.find((v) => v.lang === lang) ||
    voices.find((v) => base(v.lang) === base(lang))
  );
}
function updateVoiceStatus() {
  const unavailable = deviceOnly.has(dst.value) && !matchingVoice(dst.value);
  $("speak").hidden = unavailable;
  $("voiceStatus").hidden = !unavailable;
  $("voiceStatus").textContent = unavailable
    ? "Text only · no voice on this device"
    : "";
}
window.speechSynthesis?.addEventListener?.("voiceschanged", updateVoiceStatus);
("use strict");
const paths = {
  moon: "M21 14A9 9 0 0 1 10 3a8 8 0 0 0 11 11Z",
  mic: "M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11v1a7 7 0 0 0 14 0v-1M12 19v3",
  history: "M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l4 2",
  save: "M6 21V5q0-2 2-2h8q2 0 2 2v16l-6-4z",
  swap: "M3 8h18l-5-5M21 16H3l5 5",
  sound: "M3 9h4l6-5v16l-6-5H3zM16 9q3 3 0 6m3-9q6 6 0 12",
  paste: "M9 5H5v16h14V5h-4M9 3h6v4H9z",
  copy: "M8 8h13v13H8zM5 16H3V3h13v2",
  clear: "M6 6l12 12M6 18L18 6",
  down: "M6 9l6 6 6-6",
  arrow: "M3 12h17m-7-7 7 7-7 7",
};
const icon = (name) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[name] +
  '"/></svg>';
document.querySelectorAll("[data-icon]").forEach((b) => {
  b.insertAdjacentHTML("afterbegin", icon(b.dataset.icon));
  if (b.title) b.setAttribute("aria-label", b.title);
});
const codes =
  "af sq am ar hy as ay az bm eu be bn bho bs bg ca ceb zh-CN co hr cs da dv doi nl en eo et ee fil fi fr fy gl ka de el gn gu ht ha haw he hi hmn hu is ig ilo id ga it ja jv kn kk km rw gom ko kri ku ckb ky lo la lv ln lt lg lb mk mai mg ms ml mt mi mr mni-Mtei lus mn my ne no ny or om ps fa pl pt pa qu ro ru sm sa gd nso sr st sn sd si sk sl so es su sw sv ta tt te th ti ts tr tk ak uk ur ug uz vi cy xh yi yo zu".split(
    " ",
  );
const $ = (id) => document.getElementById(id);
const src = $("src"),
  dst = $("dst"),
  input = $("input"),
  result = $("result"),
  go = $("go");
const names = new Intl.DisplayNames(["en"], { type: "language" });
const langs = { auto: "Detect language" },
  nativeNames = { auto: "Automatic" };
for (const code of codes) {
  langs[code] =
    {
      "zh-CN": "Chinese (Simplified)",
      "mni-Mtei": "Meiteilon (Manipuri)",
      gom: "Konkani",
      lus: "Mizo",
      ak: "Twi",
      nso: "Sepedi",
      or: "Odia",
    }[code] || names.of(code);
  nativeNames[code] = new Intl.DisplayNames([code], { type: "language" }).of(
    code,
  );
}
codes.sort((a, b) => langs[a].localeCompare(langs[b]));
let editing, recognizer;
const picker = $("picker"),
  search = $("search");
function showChoices() {
  const list = $("choices");
  list.replaceChildren();
  const query = search.value.trim().toLowerCase();
  const options = editing === src ? ["auto", ...codes] : [...codes];
  if (query)
    options.sort(
      (a, b) =>
        Number(b.toLowerCase() === query) - Number(a.toLowerCase() === query),
    );
  for (const code of options) {
    if (
      ![code, langs[code], nativeNames[code]]
        .join(" ")
        .toLowerCase()
        .includes(query)
    )
      continue;
    const button = document.createElement("button");
    const subtitle = document.createElement("small");
    subtitle.textContent =
      nativeNames[code] === langs[code]
        ? code.toUpperCase()
        : nativeNames[code];
    button.append(langs[code], subtitle);
    button.classList.toggle("chosen", editing.value === code);
    button.onclick = () => {
      if (code === editing.value) return picker.close();
      const other = editing === src ? dst : src;
      if (code === other.value)
        other.value =
          editing.value === "auto"
            ? code === "en"
              ? "ur"
              : "en"
            : editing.value;
      editing.value = code;
      picker.close();
      refresh();
    };
    list.append(button);
  }
  if (!list.childElementCount) list.textContent = "No matching language";
  list.scrollTop = 0;
}
for (const menu of [src, dst])
  menu.onclick = () => {
    editing = menu;
    search.value = "";
    $("heading").textContent = menu === src ? "Translate from" : "Translate to";
    picker.showModal();
    showChoices();
    search.focus();
  };
search.oninput = showChoices;
search.onkeydown = (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    $("choices").querySelector("button")?.click();
  }
};
function dark(on) {
  document.body.classList.toggle("dark", on);
  $("theme").setAttribute("aria-pressed", on);
  try {
    localStorage.setItem("lingo.dark", String(on));
  } catch {}
}
try {
  dark(localStorage.getItem("lingo.dark") === "true");
} catch {}
$("theme").onclick = () => dark(!document.body.classList.contains("dark"));
function sourceCode() {
  return src.value === "auto" ? current?.detected : src.value;
}
function stopMic() {
  const previous = recognizer;
  recognizer = null;
  previous?.abort();
  $("mic").classList.remove("active");
  $("mic").setAttribute("aria-pressed", "false");
}
$("mic").onclick = () => {
  if (recognizer) {
    stopMic();
    return message("Voice input stopped.");
  }
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Speech)
    return message("Voice input requires a compatible browser such as Chrome.");
  stopSpeech();
  const rec = (recognizer = new Speech());
  rec.lang = sourceCode() || navigator.language;
  rec.onresult = (e) => {
    if (rec !== recognizer) return;
    input.value = e.results[0][0].transcript;
    refresh();
    input.focus();
  };
  rec.onerror = (e) => {
    if (rec === recognizer)
      message(
        e.error === "not-allowed"
          ? "Allow microphone access in your browser."
          : "Voice input unavailable. Check your microphone or language.",
      );
  };
  rec.onend = () => {
    if (rec === recognizer) stopMic();
  };
  try {
    rec.start();
    if (rec !== recognizer) return;
    $("mic").classList.add("active");
    $("mic").setAttribute("aria-pressed", "true");
    message("Listening in " + rec.lang + "… Tap the microphone to cancel.");
  } catch {
    stopMic();
    message("Could not start microphone.");
  }
};
let timer, request, current;
function message(text) {
  $("notice").textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => ($("notice").textContent = ""), 4000);
}
const records = { history: [], saved: [] };
for (const key in records) {
  try {
    const stored = JSON.parse(localStorage.getItem("lingo." + key) || "[]");
    if (Array.isArray(stored))
      records[key] = stored.filter(
        (r) =>
          r &&
          (r.a === "auto" || codes.includes(r.a)) &&
          codes.includes(r.b) &&
          ["id", "text", "answer"].every((k) => typeof r[k] === "string"),
      );
  } catch {}
}
function persist(key) {
  try {
    localStorage.setItem("lingo." + key, JSON.stringify(records[key]));
  } catch {
    message("Storage unavailable. Changes last until you reload.");
  }
}
const bytes = () => new TextEncoder().encode(input.value).length;
function busy(state) {
  go.disabled = state;
  go.innerHTML = state ? "Translating…" : "Translate " + icon("arrow");
}
function mark() {
  const saved = records.saved.some((r) => r.id === current?.id);
  $("saveBtn").classList.toggle("active", saved);
  $("saveBtn").setAttribute("aria-pressed", saved);
  $("saveBtn").title = saved ? "Remove from saved" : "Save translation";
  $("saveBtn").setAttribute("aria-label", $("saveBtn").title);
}
function refresh(record) {
  stopMic();
  request?.abort();
  stopSpeech();
  busy(false);
  message("");
  for (const menu of [src, dst]) {
    menu.dataset.last = menu.value;
    menu.replaceChildren();
    const code = menu.value;
    const tag = document.createElement("b");
    tag.textContent = code === "auto" ? "✦" : code.split("-")[0].toUpperCase();
    const title = document.createElement("span");
    title.textContent =
      code === "auto" && record
        ? "Detected · " + (langs[record.detected] || record.detected)
        : langs[code];
    menu.append(tag, title);
    menu.insertAdjacentHTML("beforeend", icon("down"));
  }
  input.lang = src.value;
  result.lang = dst.value;
  updateVoiceStatus();
  current = record;
  result.textContent = record?.answer || "";
  result.dir = record ? "auto" : "ltr";
  $("count").textContent = bytes() + " / 1500 bytes";
  $("count").style.color = bytes() > 1500 ? "#ae3119" : "";
  mark();
}
function setPair(a, b, text, record) {
  src.value = a;
  dst.value = b;
  input.value = text;
  refresh(record);
}
setPair("auto", "ur", "");
input.oninput = () => refresh();
$("clearBtn").onclick = () => {
  input.value = "";
  refresh();
  input.focus();
};
$("swap").onclick = () => {
  const code = sourceCode();
  if (!code && !input.value.trim())
    return setPair(dst.value, dst.value === "en" ? "ur" : "en", "");
  if (!codes.includes(code) || code === dst.value)
    return message("Select a different source language first.");
  setPair(dst.value, code, result.textContent || input.value);
};
async function translate() {
  if (!input.value.trim()) {
    input.focus();
    return message("Enter text to translate.");
  }
  if (bytes() > 1500)
    return message("Shorten your text to 1500 bytes or less.");
  refresh();
  const ctrl = (request = new AbortController());
  const timeout = setTimeout(() => ctrl.abort(), 15000);
  const a = src.value,
    b = dst.value,
    text = input.value;
  busy(true);
  try {
    const params = new URLSearchParams({
      client: "gtx",
      sl: a,
      tl: b,
      dt: "t",
      q: text,
    });
    const base =
      location.protocol === "file:" ||
      document.body.dataset.direct
        ? "https://translate.googleapis.com/translate_a/single"
        : "/translate";
    const options = {
      signal: ctrl.signal,
      referrerPolicy: "no-referrer",
      cache: "no-store",
    };
    let response;
    try {
      response = await fetch(base + "?" + params, options);
      if (!response.ok) throw Error();
    } catch (e) {
      if (
        base === "/translate" ||
        location.protocol === "file:" ||
        ctrl.signal.aborted
      )
        throw e;
      response = await fetch("/translate?" + params, options);
    }
    if (!response.ok) throw Error();
    const data = await response.json();
    if (request !== ctrl) return;
    const answer = data[0].map((part) => part[0]).join("");
    if (!answer.trim()) throw Error();
    const detected =
      { iw: "he", tl: "fil", zh: "zh-CN", jw: "jv" }[data[2]] || data[2] || a;
    const r = {
      detected,
      a,
      b,
      text,
      answer,
      id: JSON.stringify([a, b, text, answer]),
    };
    records.history = [
      r,
      ...records.history.filter((x) => x.id !== r.id),
    ].slice(0, 30);
    refresh(r);
    persist("history");
  } catch {
    if (request === ctrl)
      message(
        "Translation unavailable. Check your connection or try another language.",
      );
  } finally {
    clearTimeout(timeout);
    if (request === ctrl) busy(false);
  }
}
go.onclick = translate;
input.onkeydown = (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    e.preventDefault();
    if (!go.disabled) translate();
  }
};
document.querySelectorAll(".examples button").forEach(
  (button) =>
    (button.onclick = () => {
      setPair(
        "auto",
        dst.value === "en" ? "ur" : dst.value,
        button.textContent,
      );
      translate();
    }),
);
$("paste").onclick = async () => {
  try {
    const text = await navigator.clipboard.readText();
    if (new TextEncoder().encode(text).length > 1500)
      return message("Clipboard text exceeds 1500 bytes.");
    input.value = text;
    refresh();
  } catch {
    input.focus();
    message("Use Ctrl + V or your device’s paste menu.");
  }
};
$("copy").onclick = async () => {
  if (!current) return message("Translate something first.");
  try {
    await navigator.clipboard.writeText(current.answer);
    message("Translation copied.");
  } catch {
    window.getSelection().selectAllChildren(result);
    message("Text selected. Use your device’s copy command.");
  }
};
function stopSpeech() {
  const old = playback;
  if (!old) return;
  playback = null;
  clearTimeout(old.timer);
  old.button.setAttribute("aria-pressed", "false");
  old.button.classList.remove("active");
  old.button.innerHTML = icon("sound");
  old.audio?.pause();
  if (old.audio) old.audio.removeAttribute("src");
  window.speechSynthesis?.cancel();
}

function read(text, lang, button) {
  const toggle = playback?.button === button;
  stopSpeech();
  if (toggle) return message("");
  if (!text.trim()) return message("No text to read yet.");
  stopMic();
  message("");
  const job = (playback = { button });
  button.classList.add("active");
  button.setAttribute("aria-pressed", "true");
  button.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/></svg>';
  const voice = matchingVoice(lang);
  if (!voice && deviceOnly.has(lang)) {
    stopSpeech();
    return message("No matching voice installed for " + langs[lang] + ".");
  }
  const parts = text
    .trim()
    .replace(/\s+/gu, " ")
    .match(/[\s\S]{1,170}(?:\s+|$)|[\s\S]{1,170}/gu);
  let index = 0;
  function next() {
    if (playback !== job) return;
    clearTimeout(job.timer);
    if (++index === parts.length) return stopSpeech();
    play();
  }
  function fail(error) {
    if (playback !== job) return;
    stopSpeech();
    message(
      error?.name === "NotAllowedError"
        ? "Allow sound in your browser and try again."
        : "Audio unavailable for " +
            (langs[lang] || lang) +
            ". Check your connection or install a matching voice.",
    );
  }
  function online() {
    if (playback !== job || job.audio) return;
    clearTimeout(job.timer);
    const audio = (job.audio = new Audio());
    window.speechSynthesis?.cancel();
    audio.onended = next;
    audio.onerror = fail;
    play();
  }
  function play() {
    if (job.audio) {
      const params = new URLSearchParams({
        ie: "UTF-8",
        client: "tw-ob",
        tl:
          { fil: "tl", he: "iw" }[lang] ||
          (lang === "zh-CN" ? lang : lang.split("-")[0]),
        q: parts[index].trim(),
      });
      job.audio.src =
        (location.protocol === "file:"
          ? "https://translate.googleapis.com/translate_tts?"
          : "/speech?") + params;
      job.timer = setTimeout(fail, 15000);
      job.audio
        .play()
        .then(() => clearTimeout(job.timer))
        .catch(fail);
      return;
    }
    try {
      const u = (job.utterance = new SpeechSynthesisUtterance(parts[index]));
      u.lang = voice.lang;
      u.voice = voice;
      u.onstart = () => {
        if (!job.audio) clearTimeout(job.timer);
      };
      u.onerror = online;
      u.onend = () => {
        if (!job.audio) next();
      };
      job.timer = setTimeout(online, 3000);
      speechSynthesis.resume();
      speechSynthesis.speak(u);
    } catch {
      online();
    }
  }
  if (voice) play();
  else online();
}
$("listen").onclick = () =>
  read(input.value, sourceCode() || navigator.language, $("listen"));
$("speak").onclick = () => read(result.textContent, dst.value, $("speak"));
$("saveBtn").onclick = () => {
  if (!current) return message("Translate something first.");
  const list = records.saved,
    index = list.findIndex((r) => r.id === current.id);
  if (index < 0) list.unshift(current);
  else list.splice(index, 1);
  mark();
  message(index < 0 ? "Translation saved." : "Removed from saved.");
  persist("saved");
};
function show(key) {
  const dialog = $("library"),
    items = $("items");
  dialog.querySelector("h2").textContent =
    key === "saved" ? "Saved" : "History";
  items.textContent = records[key].length
    ? ""
    : key === "saved"
      ? "Bookmark a translation to save it here."
      : "Your last 30 translations will appear here.";
  records[key].forEach((r, i) => {
    const row = document.createElement("div");
    row.className = "row item";
    row.innerHTML =
      '<button class="entry"><small></small><div dir="auto"></div><span dir="auto"></span></button><button aria-label="Remove">' +
      icon("clear") +
      "</button>";
    const entry = row.firstChild;
    entry.children[0].textContent =
      (langs[r.detected] || langs[r.a]) + " → " + langs[r.b];
    entry.children[1].textContent = r.text;
    entry.children[2].textContent = r.answer;
    entry.onclick = () => {
      setPair(r.a, r.b, r.text, r);
      dialog.close();
    };
    row.lastChild.onclick = () => {
      records[key].splice(i, 1);
      persist(key);
      mark();
      show(key);
    };
    items.append(row);
  });
  if (!dialog.open) dialog.showModal();
}
$("historyBtn").onclick = () => show("history");
$("savedBtn").onclick = () => show("saved");
