(() => {
  const es = document.documentElement.lang === "es";
  const email = "contact@franciscoaleuy.ca";
  const copy = document.getElementById("copy");
  const copyStatus = document.getElementById("copy-status");
  if (navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(email);
        copyStatus.textContent = es ? "Correo copiado." : "Email copied.";
      } catch {
        copyStatus.textContent = es ? "Selecciona y copia el correo de arriba." : "Select and copy the email address above.";
      }
    });
  }
  const form = document.getElementById("request-form");
  const date = document.getElementById("date");
  const time = document.getElementById("time");
  const status = document.getElementById("status");
  const fmt = new Intl.DateTimeFormat("en-CA", {timeZone:"America/Vancouver", year:"numeric", month:"2-digit", day:"2-digit"});
  const d = Object.fromEntries(fmt.formatToParts().map(p => [p.type, p.value]));
  date.min = [d.year, d.month, d.day].join("-");
  form.hidden = false;
  form.addEventListener("submit", event => {
    event.preventDefault();
    const text = es ? "Hola Francisco, quiero pedir una llamada de 15 minutos. Mi horario preferido es: " : "Hi Francisco, I'd like a 15-minute intro. My preferred time is: ";
    const zone = es ? " (hora Vancouver)." : " (Vancouver time).";
    status.textContent = es ? "Aún no se ha enviado. Presiona Enviar en tu correo." : "Not sent yet. Press Send in your email app.";
    const subject = encodeURIComponent(es ? "Segunda Toma: solicitud de llamada" : "Segunda Toma: intro request");
    const body = encodeURIComponent(text + date.value + " " + time.value + zone + "\n\n");
    location.href = "mailto:" + email + "?subject=" + subject + "&body=" + body;
  });
})();
