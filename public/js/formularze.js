// Wysyłka formularzy (data-formularz) przez Web3Forms bez przeładowania strony.
// Walidacja: klasa wsf-validated pokazuje komunikaty "Uzupełnij to pole" (style po WS Form).
for (const form of document.querySelectorAll('form[data-formularz]')) {
  const komunikat = form.querySelector('.au-form__komunikat');
  const przycisk = form.querySelector('button[type="submit"]');
  const pokaz = (tekst, blad = false) => {
    komunikat.textContent = tekst;
    komunikat.hidden = false;
    komunikat.classList.toggle('au-form__komunikat--blad', blad);
  };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    form.classList.add('wsf-validated');
    if (!form.checkValidity()) {
      form.querySelector(':invalid')?.focus();
      return;
    }
    if (!form.access_key.value) {
      pokaz('Formularz nie jest jeszcze podłączony. Napisz do nas bezpośrednio.', true);
      return;
    }
    przycisk.disabled = true;
    try {
      const odp = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      });
      const dane = await odp.json();
      if (!odp.ok || !dane.success) throw new Error(dane.message || odp.status);
      form.reset();
      form.classList.remove('wsf-validated');
      pokaz(form.dataset.podziekowanie);
    } catch {
      pokaz('Nie udało się wysłać. Spróbuj ponownie za chwilę.', true);
    } finally {
      przycisk.disabled = false;
    }
  });
}
