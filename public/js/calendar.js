const payments = document.querySelector('#payments');
const errorBox = document.querySelector('#error');

async function showCalendar() {
  try {
    const subs = await fetchSubscriptions();

    // сортирую по дате, ближайший платеж первый
    subs.sort(function(a, b) {
      return new Date(a.nextPaymentDate) - new Date(b.nextPaymentDate);
    });

    subs.forEach(function(sub) {
      const li = document.createElement('li');
      const date = new Date(sub.nextPaymentDate).toLocaleDateString('fi-FI');
      li.textContent = `${date} – ${sub.name}, ${sub.price} €`;
      payments.append(li);
    });
  } catch (error) {
    errorBox.textContent = 'Palvelimeen ei saada yhteyttä. Käynnistä palvelin ja päivitä sivu.';
    errorBox.hidden = false;
  }
}

showCalendar();
