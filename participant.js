const PARTICIPANT_PORTAL_URL =
  "https://vzryajnhanpdwsbnlzrt.supabase.co/functions/v1/participant-portal";

const loginForm =
  document.getElementById("participantLoginForm");

const accessCodeInput =
  document.getElementById("participantAccessCode");

const loginError =
  document.getElementById("loginError");

const loginView =
  document.getElementById("loginView");

const welcomeView =
  document.getElementById("welcomeView");

const welcomeMessage =
  document.getElementById("welcomeMessage");

const presentationLink =
  document.getElementById("presentationLink");


loginForm.addEventListener(
  "submit",
  async (event) => {
    event.preventDefault();

    loginError.hidden = true;

    const accessCode =
      accessCodeInput.value
        .trim()
        .toUpperCase();

    if (!/^[A-Z0-9]{5}$/.test(accessCode)) {
      loginError.textContent =
        "Lütfen geçerli bir 5 karakterli katılımcı kodu giriniz.";

      loginError.hidden = false;

      return;
    }

    const submitButton =
      loginForm.querySelector(
        'button[type="submit"]'
      );

    submitButton.disabled = true;
    submitButton.textContent = "Kontrol ediliyor...";

    try {
      const response = await fetch(
        PARTICIPANT_PORTAL_URL,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            access_code: accessCode
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.ok) {
        throw new Error(
          "Katılımcı kodu geçersiz."
        );
      }

      // İsmi HTML olarak değil, güvenli text olarak göster.
      welcomeMessage.textContent =
        `Merhaba ${data.name}`;

      // Supabase tarafından oluşturulan geçici signed URL.
      presentationLink.href =
        data.pdf_url;

      loginView.hidden = true;
      welcomeView.hidden = false;

      // Access code'u browser storage'a kaydetmiyoruz.
      accessCodeInput.value = "";
    } catch (error) {
      loginError.textContent =
        "Katılımcı kodu geçersiz veya işlem sırasında bir hata oluştu.";

      loginError.hidden = false;
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Devam Et";
    }
  }
);