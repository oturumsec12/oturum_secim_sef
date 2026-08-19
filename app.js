import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

/*
  YENİ SUPABASE PROJENİZE AİT BİLGİLERİ BURAYA YAZIN.
  SUPABASE_URL yalnızca https://xxxx.supabase.co biçiminde olmalı.
  Sonuna /rest/v1 EKLEMEYİN.
*/
const SUPABASE_URL = "https://vzryajnhanpdwsbnlzrt.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_d6TzYQ7XSxNKdpMxfd1TvA_LcUVI-4B";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const codeInput = document.querySelector("#codeInput");
const showSlotsButton = document.querySelector("#showSlotsButton");
const codeError = document.querySelector("#codeError");
const selectionPanel = document.querySelector("#selectionPanel");
const infoMessage = document.querySelector("#infoMessage");
const slotsContainer = document.querySelector("#slots");
const saveButton = document.querySelector("#saveButton");
const saveMessage = document.querySelector("#saveMessage");

let currentCode = "";
let selectedSlotId = null;

function configLooksValid() {
  return (
    SUPABASE_URL.startsWith("https://") &&
    SUPABASE_URL.includes(".supabase.co") &&
    !SUPABASE_URL.includes("/rest/v1") &&
    !SUPABASE_URL.includes("BURAYA_") &&
    !SUPABASE_PUBLISHABLE_KEY.includes("BURAYA_") &&
    SUPABASE_PUBLISHABLE_KEY.length > 20
  );
}

function normalizeCode(value) {
  return String(value ?? "").trim().toUpperCase();
}

function formatSessionDate(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);

  const datePart = new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long"
  }).format(date);

  const timePart = new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(date);

  return `${datePart}, ${timePart}`;
}

function setCodeError(message = "") {
  codeError.textContent = message;
}

function setSaveMessage(message = "", type = "") {
  saveMessage.textContent = message;
  saveMessage.classList.remove("error-message", "success-message");
  if (type === "error") saveMessage.classList.add("error-message");
  if (type === "success") saveMessage.classList.add("success-message");
}

function renderSlots(slots) {
  slotsContainer.innerHTML = "";
  selectedSlotId = null;

  if (!Array.isArray(slots) || slots.length === 0) {
    const empty = document.createElement("div");
    empty.className = "slot-empty";
    empty.textContent = "Şu anda seçilebilecek uygun oturum bulunmamaktadır.";
    slotsContainer.appendChild(empty);
    saveButton.disabled = true;
    return;
  }

  for (const slot of slots) {
    const item = document.createElement("div");
    item.className = "slot";
    item.tabIndex = 0;
    item.setAttribute("role", "button");
    item.dataset.slotId = String(slot.id);
    const slotTitle = document.createElement("div");
    slotTitle.className = "slot-title";
    slotTitle.textContent = formatSessionDate(slot.starts_at);

    const slotCount = document.createElement("div");
    slotCount.className = "slot-count";
    slotCount.textContent = `${slot.total_selected}/50 kişi seçti`;

    item.appendChild(slotTitle);
    item.appendChild(slotCount);


    if (slot.is_selected) {
      item.classList.add("selected");
      selectedSlotId = slot.id;
    }

    const choose = () => {
      document.querySelectorAll(".slot").forEach((el) => el.classList.remove("selected"));
      item.classList.add("selected");
      selectedSlotId = slot.id;
      saveButton.disabled = false;
      setSaveMessage();
    };

    item.addEventListener("click", choose);
    item.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        choose();
      }
    });

    slotsContainer.appendChild(item);
  }

  saveButton.disabled = selectedSlotId === null;
}

async function loadOptions() {
  setCodeError();
  setSaveMessage();

  if (!configLooksValid()) {
    setCodeError("app.js dosyasında yeni Supabase API URL ve Publishable key değerlerini giriniz.");
    return;
  }

  const code = normalizeCode(codeInput.value);
  if (!code) {
    setCodeError("Lütfen kullanıcı kodunuzu giriniz.");
    selectionPanel.classList.add("hidden");
    return;
  }

  currentCode = code;
  showSlotsButton.disabled = true;
  showSlotsButton.textContent = "Yükleniyor...";

  try {
    const { data, error } = await supabase.rpc("app_get_options", { p_code: currentCode });

    if (error) {
      console.error(error);
      setCodeError("Oturum listesi alınırken hata oluştu. Lütfen tekrar deneyiniz.");
      selectionPanel.classList.add("hidden");
      return;
    }

    if (!data?.ok) {
      setCodeError(data?.message || "Kullanıcı kodu hatalı");
      selectionPanel.classList.add("hidden");
      return;
    }

    selectionPanel.classList.remove("hidden");

    if (data.selected_starts_at) {
      infoMessage.textContent = `Seçim yaptığınız oturum: ${formatSessionDate(data.selected_starts_at)}`;
    } else {
      infoMessage.textContent = "Henüz oturum seçimi yapmadınız";
    }

    renderSlots(data.slots);
  } catch (error) {
    console.error(error);
    setCodeError("Oturum listesi alınırken hata oluştu. Lütfen tekrar deneyiniz.");
    selectionPanel.classList.add("hidden");
  } finally {
    showSlotsButton.disabled = false;
    showSlotsButton.textContent = "Oturum listesini göster";
  }
}

async function saveSelection() {
  setSaveMessage();

  if (!currentCode) {
    setSaveMessage("Önce kullanıcı kodunuzu giriniz.", "error");
    return;
  }

  if (!selectedSlotId) {
    setSaveMessage("Lütfen listeden bir oturum seçiniz.", "error");
    return;
  }

  saveButton.disabled = true;
  const originalText = saveButton.textContent;
  saveButton.textContent = "Kaydediliyor...";

  try {
    const { data, error } = await supabase.rpc("app_select_session", {
      p_code: currentCode,
      p_slot_id: selectedSlotId
    });

    if (error) {
      console.error(error);
      setSaveMessage("Kayıt sırasında hata oluştu. Lütfen tekrar deneyiniz.", "error");
      return;
    }

    if (!data?.ok) {
      setSaveMessage(data?.message || "Seçim kaydedilemedi.", "error");
      return;
    }

    const successText = data.message || "Seçiminiz kaydedildi.";
    await loadOptions();
    setSaveMessage(successText, "success");
  } catch (error) {
    console.error(error);
    setSaveMessage("Kayıt sırasında hata oluştu. Lütfen tekrar deneyiniz.", "error");
  } finally {
    saveButton.textContent = originalText;
    saveButton.disabled = selectedSlotId === null;
  }
}

showSlotsButton.addEventListener("click", loadOptions);
saveButton.addEventListener("click", saveSelection);
codeInput.addEventListener("keydown", (event) => { if (event.key === "Enter") loadOptions(); });
codeInput.addEventListener("input", () => { setCodeError(); setSaveMessage(); });
saveButton.disabled = true;
