import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

/*
  YENİ SUPABASE PROJENİZE AİT BİLGİLERİ BURAYA YAZIN.
  SUPABASE_URL yalnızca https://xxxx.supabase.co biçiminde olmalı.
  Sonuna /rest/v1 EKLEMEYİN.
*/
const SUPABASE_URL = "https://vzryajnhanpdwsbnlzrt.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_d6TzYQ7XSxNKdpMxfd1TvA_LcUVI-4B";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const loginCard = document.querySelector("#loginCard");
const adminCodeInput = document.querySelector("#adminCodeInput");
const loginButton = document.querySelector("#loginButton");
const loginMessage = document.querySelector("#loginMessage");
const dashboard = document.querySelector("#dashboard");
const globalMessage = document.querySelector("#globalMessage");
const refreshButton = document.querySelector("#refreshButton");
const exportButton = document.querySelector("#exportButton");
const logoutButton = document.querySelector("#logoutButton");
const totalParticipants = document.querySelector("#totalParticipants");
const selectedParticipants = document.querySelector("#selectedParticipants");
const unselectedParticipants = document.querySelector("#unselectedParticipants");
const totalSlots = document.querySelector("#totalSlots");
const newSlotDate = document.querySelector("#newSlotDate");
const newSlotTime = document.querySelector("#newSlotTime");
const addSlotButton = document.querySelector("#addSlotButton");
const addSlotMessage = document.querySelector("#addSlotMessage");
const slotGrid = document.querySelector("#slotGrid");
const slotCountText = document.querySelector("#slotCountText");
const participantCodesInput = document.querySelector("#participantCodesInput");
const findSelectionsButton = document.querySelector("#findSelectionsButton");
const deleteSelectionsButton = document.querySelector("#deleteSelectionsButton");
const participantActionMessage = document.querySelector("#participantActionMessage");
const participantResults = document.querySelector("#participantResults");
const modalBackdrop = document.querySelector("#modalBackdrop");
const modalTitle = document.querySelector("#modalTitle");
const modalBody = document.querySelector("#modalBody");
const closeModalButton = document.querySelector("#closeModalButton");

const newParticipantCode =
  document.querySelector("#newParticipantCode");

const newParticipantDepartment =
  document.querySelector("#newParticipantDepartment");

const addParticipantButton =
  document.querySelector("#addParticipantButton");

const addParticipantMessage =
  document.querySelector("#addParticipantMessage");

  const deleteParticipantCode =
  document.querySelector("#deleteParticipantCode");

const deleteParticipantButton =
  document.querySelector("#deleteParticipantButton");

const deleteParticipantMessage =
  document.querySelector("#deleteParticipantMessage");

let adminCode = "";

function configLooksValid() {
  return SUPABASE_URL.startsWith("https://") &&
    SUPABASE_URL.includes(".supabase.co") &&
    !SUPABASE_URL.includes("/rest/v1") &&
    !SUPABASE_URL.includes("BURAYA_") &&
    !SUPABASE_PUBLISHABLE_KEY.includes("BURAYA_") &&
    SUPABASE_PUBLISHABLE_KEY.length > 20;
}

function setMessage(element, message = "", type = "") {
  element.textContent = message;
  element.classList.remove("error-message", "success-message");
  if (type === "error") element.classList.add("error-message");
  if (type === "success") element.classList.add("success-message");
}

function formatSessionDate(isoString) {
  if (!isoString) return "—";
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

function formatDateTimeForExport(isoString) {
  if (!isoString) return "";
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(new Date(isoString));
}

function normalizeAdminCode(value) { return String(value ?? "").trim().toUpperCase(); }
function parseAccessCodes(value) {
  return [...new Set(String(value ?? "").split(/[\s,;]+/).map((x) => x.trim().toUpperCase()).filter(Boolean))];
}

function openModal(title, bodyNode) {
  modalTitle.textContent = title;
  modalBody.innerHTML = "";
  modalBody.appendChild(bodyNode);
  modalBackdrop.classList.remove("hidden");
}
function closeModal() { modalBackdrop.classList.add("hidden"); modalBody.innerHTML = ""; }

async function login() {
  setMessage(loginMessage);
  if (!configLooksValid()) {
    setMessage(loginMessage, "admin.js dosyasında yeni Supabase API URL ve Publishable key değerlerini giriniz.", "error");
    return;
  }

  const code = normalizeAdminCode(adminCodeInput.value);
  if (!/^[A-Z0-9]{6}$/.test(code)) {
    setMessage(loginMessage, "Admin kodu 6 karakterli harf/rakam kombinasyonu olmalıdır.", "error");
    return;
  }

  loginButton.disabled = true;
  loginButton.textContent = "Kontrol ediliyor...";
  try {
    const { data, error } = await supabase.rpc("admin_get_dashboard", { p_admin_code: code });
    if (error) {
      console.error(error);
      setMessage(loginMessage, "Admin bilgileri alınırken hata oluştu.", "error");
      return;
    }
    if (!data?.ok) {
      setMessage(loginMessage, data?.message || "Admin kodu hatalı.", "error");
      return;
    }

    adminCode = code;
    adminCodeInput.value = "";
    loginCard.classList.add("hidden");
    dashboard.classList.remove("hidden");
    renderDashboard(data);
  } catch (error) {
    console.error(error);
    setMessage(loginMessage, "Admin bilgileri alınırken hata oluştu.", "error");
  } finally {
    loginButton.disabled = false;
    loginButton.textContent = "Giriş Yap";
  }
}

async function refreshDashboard(showMessage = false) {
  if (!adminCode) return;
  refreshButton.disabled = true;
  try {
    const { data, error } = await supabase.rpc("admin_get_dashboard", { p_admin_code: adminCode });
    if (error) {
      console.error(error);
      setMessage(globalMessage, "Dashboard yenilenirken hata oluştu.", "error");
      return;
    }
    if (!data?.ok) {
      setMessage(globalMessage, data?.message || "Admin kodu doğrulanamadı.", "error");
      return;
    }
    renderDashboard(data);
    if (showMessage) setMessage(globalMessage, "Bilgiler yenilendi.", "success");
  } finally {
    refreshButton.disabled = false;
  }
}

function renderDashboard(data) {
  const summary = data.summary || {};
  totalParticipants.textContent = summary.total_participants ?? 0;
  selectedParticipants.textContent = summary.selected_participants ?? 0;
  unselectedParticipants.textContent = summary.unselected_participants ?? 0;
  totalSlots.textContent = summary.total_slots ?? 0;
  renderSlotGrid(Array.isArray(data.slots) ? data.slots : []);
}

function renderSlotGrid(slots) {
  slotGrid.innerHTML = "";
  slotCountText.textContent = `${slots.length} slot`;
  if (slots.length === 0) {
    slotGrid.textContent = "Henüz oturum slotu bulunmamaktadır.";
    return;
  }

  for (const slot of slots) {
    const card = document.createElement("article");
    card.className = "slot-card";
    if (!slot.is_active) card.classList.add("disabled-slot");
    if (slot.is_past) card.classList.add("past-slot");

    const title = document.createElement("div");
    title.className = "slot-title";
    title.textContent = formatSessionDate(slot.starts_at);

    const meta = document.createElement("div");
    meta.className = "slot-meta";
    const capacity = document.createElement("div");
    capacity.className = "capacity";
    capacity.textContent = `${slot.participant_count ?? 0}/${slot.capacity ?? 50}`;
    const status = document.createElement("span");
    status.className = `status-badge ${slot.is_active ? "status-enabled" : "status-disabled"}`;
    status.textContent = slot.is_active ? "Etkin" : "Devre Dışı";
    meta.append(capacity, status);
    card.append(title, meta);

    // Doluluk progress bar
    const participantCount = Number(slot.participant_count ?? 0);
    const slotCapacity = Number(slot.capacity ?? 50);

    const occupancyPercent = slotCapacity > 0
      ? Math.min(
          100,
          Math.round((participantCount / slotCapacity) * 100)
        )
      : 0;

    const progressWrap = document.createElement("div");
    progressWrap.className = "capacity-progress";

    progressWrap.setAttribute("role", "progressbar");
    progressWrap.setAttribute("aria-valuemin", "0");
    progressWrap.setAttribute(
      "aria-valuemax",
      String(slotCapacity)
    );
    progressWrap.setAttribute(
      "aria-valuenow",
      String(participantCount)
    );
    progressWrap.setAttribute(
      "aria-label",
      `Oturum doluluğu: ${participantCount}/${slotCapacity}`
    );

    const progressBar = document.createElement("div");
    progressBar.className = "capacity-progress-bar";
    progressBar.style.width = `${occupancyPercent}%`;

    if (occupancyPercent >= 100) {
      progressBar.classList.add("capacity-full");

    } else if (occupancyPercent >= 90) {
      progressBar.classList.add("capacity-critical");

    } else if (occupancyPercent >= 70) {
      progressBar.classList.add("capacity-high");

    } else if (occupancyPercent >= 40) {
      progressBar.classList.add("capacity-medium");

    } else {
      progressBar.classList.add("capacity-low");
    }

    progressWrap.appendChild(progressBar);
    card.appendChild(progressWrap);

    if (slot.is_past) {
      const past = document.createElement("span");
      past.className = "past-label";
      past.textContent = "Tarihi geçmiş oturum";
      card.appendChild(past);
    }

    const actions = document.createElement("div");
    actions.className = "slot-actions";

    const viewButton = document.createElement("button");
    viewButton.type = "button";
    viewButton.className = "slot-action view-button";
    viewButton.textContent = "Katılımcıları Gör";
    viewButton.addEventListener("click", () => viewSlotParticipants(slot));

    const toggleButton = document.createElement("button");
    toggleButton.type = "button";
    toggleButton.className = "slot-action toggle-button";
    toggleButton.textContent = slot.is_active ? "Devre dışı bırak" : "Etkinleştir";
    toggleButton.disabled = Boolean(slot.is_past && !slot.is_active);
    toggleButton.addEventListener("click", () => toggleSlot(slot));

    const clearButton = document.createElement("button");
    clearButton.type = "button";
    clearButton.className = "slot-action clear-button";
    clearButton.textContent = "Slot Seçimlerini Temizle";
    clearButton.disabled = Number(slot.participant_count ?? 0) === 0;
    clearButton.addEventListener("click", () => clearSlotSelections(slot));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "slot-action delete-button";
    deleteButton.textContent = "Slotu Sil";
    deleteButton.addEventListener("click", () => deleteSlot(slot));

    actions.append(viewButton, toggleButton, clearButton, deleteButton);
    card.appendChild(actions);
    slotGrid.appendChild(card);
  }
}

async function addSlot() {
  setMessage(addSlotMessage);
  const date = newSlotDate.value;
  const time = newSlotTime.value;
  if (!date || !time) {
    setMessage(addSlotMessage, "Lütfen tarih ve saat seçiniz.", "error");
    return;
  }

  const startsAt = `${date}T${time}:00+03:00`;
  addSlotButton.disabled = true;
  try {
    const { data, error } = await supabase.rpc("admin_add_slot", {
      p_admin_code: adminCode,
      p_starts_at: startsAt
    });
    if (error) {
      console.error(error);
      setMessage(addSlotMessage, "Oturum eklenirken hata oluştu.", "error");
      return;
    }
    if (!data?.ok) {
      setMessage(addSlotMessage, data?.message || "Oturum eklenemedi.", "error");
      return;
    }
    setMessage(addSlotMessage, data.message || "Yeni oturum eklendi.", "success");
    newSlotDate.value = "";
    newSlotTime.value = "";
    await refreshDashboard();
  } finally {
    addSlotButton.disabled = false;
  }
}


async function addParticipant() {

  setMessage(addParticipantMessage);

  const accessCode =
    String(newParticipantCode.value || "")
      .trim()
      .toUpperCase();

  const departmentNo =
    Number(newParticipantDepartment.value);


  if (!/^[A-Z0-9]{5}$/.test(accessCode)) {

    setMessage(
      addParticipantMessage,
      "Kullanıcı kodu 5 karakterli harf/rakam kombinasyonu olmalıdır.",
      "error"
    );

    return;
  }


  if (
    !Number.isInteger(departmentNo) ||
    departmentNo <= 0
  ) {

    setMessage(
      addParticipantMessage,
      "Geçerli bir departman numarası giriniz.",
      "error"
    );

    return;
  }


  addParticipantButton.disabled = true;
  addParticipantButton.textContent = "Ekleniyor...";


  try {

    const { data, error } = await supabase.rpc(
      "admin_add_participant",
      {
        p_admin_code: adminCode,
        p_access_code: accessCode,
        p_department_no: departmentNo
      }
    );


    if (error) {

      console.error(error);

      setMessage(
        addParticipantMessage,
        "Katılımcı eklenirken hata oluştu.",
        "error"
      );

      return;
    }


    if (!data?.ok) {

      setMessage(
        addParticipantMessage,
        data?.message ||
          "Katılımcı eklenemedi.",
        "error"
      );

      return;
    }


    setMessage(
      addParticipantMessage,
      data.message ||
        "Katılımcı başarıyla eklendi.",
      "success"
    );


    // Alanları temizle
    newParticipantCode.value = "";
    newParticipantDepartment.value = "";


    // Üstteki toplam katılımcı sayısını güncelle
    await refreshDashboard();


  } catch (error) {

    console.error(error);

    setMessage(
      addParticipantMessage,
      "Katılımcı eklenirken hata oluştu.",
      "error"
    );

  } finally {

    addParticipantButton.disabled = false;
    addParticipantButton.textContent =
      "Katılımcı Ekle";

  }
}


async function deleteParticipant() {

  setMessage(deleteParticipantMessage);

  const accessCode =
    String(deleteParticipantCode.value || "")
      .trim()
      .toUpperCase();


  if (!/^[A-Z0-9]{5}$/.test(accessCode)) {

    setMessage(
      deleteParticipantMessage,
      "Kullanıcı kodu 5 karakterli harf/rakam kombinasyonu olmalıdır.",
      "error"
    );

    return;
  }


  deleteParticipantButton.disabled = true;


  try {

    /*
      Önce kullanıcıyı ve mevcut seçimini buluyoruz.
      Böylece silmeden önce admin'e neyin silineceğini gösterebiliriz.
    */

    const {
      data: lookupData,
      error: lookupError
    } = await supabase.rpc(
      "admin_get_participant_selections",
      {
        p_admin_code: adminCode,
        p_access_codes: [accessCode]
      }
    );


    if (lookupError) {

      console.error(lookupError);

      setMessage(
        deleteParticipantMessage,
        "Katılımcı bilgileri alınırken hata oluştu.",
        "error"
      );

      return;
    }


    if (!lookupData?.ok) {

      setMessage(
        deleteParticipantMessage,
        lookupData?.message ||
          "Katılımcı bilgileri alınamadı.",
        "error"
      );

      return;
    }


    const participants =
      Array.isArray(lookupData.participants)
        ? lookupData.participants
        : [];


    const participant =
      participants.find(
        (item) =>
          String(item.access_code).toUpperCase() ===
          accessCode
      );


    if (!participant) {

      setMessage(
        deleteParticipantMessage,
        `${accessCode} kullanıcı kodu sistemde bulunamadı.`,
        "error"
      );

      return;
    }


    const selectionText =
      participant.slot_id
        ? formatSessionDate(participant.starts_at)
        : "Henüz oturum seçimi yapmadı";


    const confirmed = window.confirm(

      `${accessCode} kodlu katılımcı sistemden tamamen silinecek.\n\n` +

      `Departman: ${participant.department_no}\n` +

      `Mevcut seçim: ${selectionText}\n\n` +

      `Varsa mevcut oturum seçimi de silinecektir.\n` +

      `Kullanıcı kodu artık geçerli olmayacaktır.\n\n` +

      `Bu işlem geri alınamaz.\n\n` +

      `Devam etmek istiyor musunuz?`
    );


    if (!confirmed) {
      return;
    }


    /*
      Gerçek silme işlemi
    */

    const {
      data,
      error
    } = await supabase.rpc(
      "admin_delete_participant",
      {
        p_admin_code: adminCode,
        p_access_code: accessCode
      }
    );


    if (error) {

      console.error(error);

      setMessage(
        deleteParticipantMessage,
        "Katılımcı silinirken hata oluştu.",
        "error"
      );

      return;
    }


    if (!data?.ok) {

      setMessage(
        deleteParticipantMessage,
        data?.message ||
          "Katılımcı silinemedi.",
        "error"
      );

      return;
    }


    setMessage(
      deleteParticipantMessage,
      data.message,
      "success"
    );


    // Input alanını temizle
    deleteParticipantCode.value = "";


    // Üst özet bilgilerini ve slot doluluklarını yenile
    await refreshDashboard();


  } catch (error) {

    console.error(error);

    setMessage(
      deleteParticipantMessage,
      "Katılımcı silinirken hata oluştu.",
      "error"
    );

  } finally {

    deleteParticipantButton.disabled = false;

  }

}

async function toggleSlot(slot) {
  const targetEnabled = !slot.is_active;
  const actionText = targetEnabled ? "Etkinleştir" : "Devre dışı bırak";
  if (!window.confirm(`${formatSessionDate(slot.starts_at)} oturumunu ${actionText.toLowerCase()} istediğinize emin misiniz?`)) return;

  const { data, error } = await supabase.rpc("admin_set_slot_enabled", {
    p_admin_code: adminCode,
    p_slot_id: slot.id,
    p_enabled: targetEnabled
  });
  if (error) {
    console.error(error);
    setMessage(globalMessage, "Oturum durumu değiştirilirken hata oluştu.", "error");
    return;
  }
  if (!data?.ok) {
    setMessage(globalMessage, data?.message || "İşlem gerçekleştirilemedi.", "error");
    return;
  }
  setMessage(globalMessage, data.message, "success");
  await refreshDashboard();
}

async function viewSlotParticipants(slot) {
  const { data, error } = await supabase.rpc("admin_get_slot_participants", {
    p_admin_code: adminCode,
    p_slot_id: slot.id
  });
  if (error) {
    console.error(error);
    setMessage(globalMessage, "Katılımcılar alınırken hata oluştu.", "error");
    return;
  }
  if (!data?.ok) {
    setMessage(globalMessage, data?.message || "Katılımcılar alınamadı.", "error");
    return;
  }

  const wrapper = document.createElement("div");
  const participants = Array.isArray(data.participants) ? data.participants : [];
  const summary = document.createElement("p");
  summary.textContent = `${participants.length} katılımcı`;
  wrapper.appendChild(summary);

  if (participants.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "Bu oturumu seçmiş katılımcı bulunmamaktadır.";
    wrapper.appendChild(empty);
  } else {
    for (const participant of participants) {
      const row = document.createElement("div");
      row.className = "modal-participant";
      const code = document.createElement("strong");
      code.textContent = participant.access_code;
      const dept = document.createElement("span");
      dept.textContent = `Departman: ${participant.department_no}`;
      row.append(code, dept);
      wrapper.appendChild(row);
    }
  }
  openModal(formatSessionDate(data.starts_at), wrapper);
}

async function clearSlotSelections(slot) {
  const count = Number(slot.participant_count ?? 0);
  const confirmed = window.confirm(
    `${formatSessionDate(slot.starts_at)} oturumundaki ${count} seçim silinecek.\n\n` +
    `Oturum otomatik olarak Devre Dışı bırakılacak.\n` +
    `Katılımcı kayıtları silinmeyecek ve bu kişiler yeniden oturum seçebilecek.\n\n` +
    `Devam etmek istiyor musunuz?`
  );
  if (!confirmed) return;

  const { data, error } = await supabase.rpc("admin_clear_slot_selections", {
    p_admin_code: adminCode,
    p_slot_id: slot.id
  });
  if (error) {
    console.error(error);
    setMessage(globalMessage, "Slot seçimleri temizlenirken hata oluştu.", "error");
    return;
  }
  if (!data?.ok) {
    setMessage(globalMessage, data?.message || "Seçimler temizlenemedi.", "error");
    return;
  }
  setMessage(globalMessage, data.message, "success");
  await refreshDashboard();
}

async function deleteSlot(slot) {
  const count = Number(slot.participant_count ?? 0);
  if (count > 0) {
    setMessage(globalMessage, "Bu oturumda mevcut seçimler var. Önce “Slot Seçimlerini Temizle” işlemini kullanın.", "error");
    return;
  }
  if (!window.confirm(`${formatSessionDate(slot.starts_at)} oturumunu tamamen silmek istediğinize emin misiniz?`)) return;

  const { data, error } = await supabase.rpc("admin_delete_slot", {
    p_admin_code: adminCode,
    p_slot_id: slot.id
  });
  if (error) {
    console.error(error);
    setMessage(globalMessage, "Oturum silinirken hata oluştu.", "error");
    return;
  }
  if (!data?.ok) {
    setMessage(globalMessage, data?.message || "Oturum silinemedi.", "error");
    return;
  }
  setMessage(globalMessage, data.message, "success");
  await refreshDashboard();
}

function renderParticipantSelectionResults(items, requestedCodes) {
  participantResults.innerHTML = "";
  const byCode = new Map((Array.isArray(items) ? items : []).map((item) => [String(item.access_code).toUpperCase(), item]));

  for (const requestedCode of requestedCodes) {
    const item = byCode.get(requestedCode);
    const row = document.createElement("div");
    row.className = "participant-result-row";
    const code = document.createElement("strong");
    code.textContent = requestedCode;
    const dept = document.createElement("span");
    dept.textContent = item ? `Departman ${item.department_no}` : "Kullanıcı bulunamadı";
    const selection = document.createElement("span");
    selection.textContent = !item ? "—" : (!item.slot_id ? "Henüz seçim yapmadı" : formatSessionDate(item.starts_at));
    row.append(code, dept, selection);
    participantResults.appendChild(row);
  }
}

async function findParticipantSelections() {
  setMessage(participantActionMessage);
  const codes = parseAccessCodes(participantCodesInput.value);
  if (codes.length === 0) {
    setMessage(participantActionMessage, "Lütfen en az bir kullanıcı kodu giriniz.", "error");
    participantResults.innerHTML = "";
    return;
  }

  findSelectionsButton.disabled = true;
  try {
    const { data, error } = await supabase.rpc("admin_get_participant_selections", {
      p_admin_code: adminCode,
      p_access_codes: codes
    });
    if (error) {
      console.error(error);
      setMessage(participantActionMessage, "Kullanıcı seçimleri alınırken hata oluştu.", "error");
      return;
    }
    if (!data?.ok) {
      setMessage(participantActionMessage, data?.message || "Kullanıcı seçimleri alınamadı.", "error");
      return;
    }
    renderParticipantSelectionResults(data.participants, codes);
    setMessage(participantActionMessage, `${codes.length} kullanıcı kodu kontrol edildi.`, "success");
  } finally {
    findSelectionsButton.disabled = false;
  }
}

async function deleteParticipantSelections() {
  setMessage(participantActionMessage);
  const codes = parseAccessCodes(participantCodesInput.value);
  if (codes.length === 0) {
    setMessage(participantActionMessage, "Lütfen en az bir kullanıcı kodu giriniz.", "error");
    return;
  }
  if (!window.confirm(`${codes.length} kullanıcı kodu için mevcut oturum seçimleri silinecek. Katılımcı kayıtları silinmeyecek. Devam edilsin mi?`)) return;

  deleteSelectionsButton.disabled = true;
  try {
    const { data, error } = await supabase.rpc("admin_delete_participant_selections", {
      p_admin_code: adminCode,
      p_access_codes: codes
    });
    if (error) {
      console.error(error);
      setMessage(participantActionMessage, "Kullanıcı seçimleri silinirken hata oluştu.", "error");
      return;
    }
    if (!data?.ok) {
      setMessage(participantActionMessage, data?.message || "Seçimler silinemedi.", "error");
      return;
    }
    setMessage(participantActionMessage, data.message, "success");
    await refreshDashboard();
    await findParticipantSelections();
  } finally {
    deleteSelectionsButton.disabled = false;
  }
}

async function exportToExcel() {
  setMessage(globalMessage);
  exportButton.disabled = true;
  try {
    const { data, error } = await supabase.rpc("admin_get_export", { p_admin_code: adminCode });
    if (error) {
      console.error(error);
      setMessage(globalMessage, "Rapor alınırken hata oluştu.", "error");
      return;
    }
    if (!data?.ok) {
      setMessage(globalMessage, data?.message || "Rapor alınamadı.", "error");
      return;
    }

    const rows = (Array.isArray(data.rows) ? data.rows : []).map((row) => ({
      "Kullanıcı Kodu": row.access_code ?? "",
      "Departman": row.department_no ?? "",
      "Seçim Durumu": row.selection_status ?? "",
      "Slot ID": row.slot_id ?? "",
      "Seçilen Oturum": formatDateTimeForExport(row.starts_at),
      "Seçim Zamanı": formatDateTimeForExport(row.selected_at)
    }));

    if (window.XLSX) {
      const worksheet = XLSX.utils.json_to_sheet(rows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Oturum Secimleri");
      const stamp = new Intl.DateTimeFormat("sv-SE", {
        timeZone: "Europe/Istanbul",
        year: "numeric", month: "2-digit", day: "2-digit"
      }).format(new Date());
      XLSX.writeFile(workbook, `oturum-secimleri-${stamp}.xlsx`);
      setMessage(globalMessage, "Excel raporu oluşturuldu.", "success");
      return;
    }

    const headers = Object.keys(rows[0] || {
      "Kullanıcı Kodu": "", "Departman": "", "Seçim Durumu": "", "Slot ID": "", "Seçilen Oturum": "", "Seçim Zamanı": ""
    });
    const csvEscape = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const lines = [headers.map(csvEscape).join(";"), ...rows.map((row) => headers.map((h) => csvEscape(row[h])).join(";"))];
    const blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "oturum-secimleri.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setMessage(globalMessage, "CSV raporu oluşturuldu.", "success");
  } finally {
    exportButton.disabled = false;
  }
}

function logout() {
  adminCode = "";
  dashboard.classList.add("hidden");
  loginCard.classList.remove("hidden");
  participantResults.innerHTML = "";
  participantCodesInput.value = "";
  setMessage(globalMessage);
  setMessage(loginMessage);
  adminCodeInput.focus();
}

loginButton.addEventListener("click", login);
adminCodeInput.addEventListener("keydown", (event) => { if (event.key === "Enter") login(); });
refreshButton.addEventListener("click", () => refreshDashboard(true));
exportButton.addEventListener("click", exportToExcel);
logoutButton.addEventListener("click", logout);
addSlotButton.addEventListener("click", addSlot);
newParticipantCode.addEventListener(
  "keydown",
  (event) => {
    if (event.key === "Enter") {
      addParticipant();
    }
  }
);

newParticipantDepartment.addEventListener(
  "keydown",
  (event) => {
    if (event.key === "Enter") {
      addParticipant();
    }
  }
);
addParticipantButton.addEventListener(
  "click",
  addParticipant
);

deleteParticipantButton.addEventListener(
  "click",
  deleteParticipant
);
deleteParticipantCode.addEventListener(
  "keydown",
  (event) => {

    if (event.key === "Enter") {
      deleteParticipant();
    }

  }
);
findSelectionsButton.addEventListener("click", findParticipantSelections);
deleteSelectionsButton.addEventListener("click", deleteParticipantSelections);
closeModalButton.addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", (event) => { if (event.target === modalBackdrop) closeModal(); });
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modalBackdrop.classList.contains("hidden")) closeModal();
});
