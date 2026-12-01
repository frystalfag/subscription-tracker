const list = document.querySelector('#subscription-list');
const errorBox = document.querySelector('#error');

function createCard(subscription) {
  const card = document.createElement('div');
  card.classList.add('card');

  const cycle = subscription.billingCycle === 'monthly' ? 'kk' : 'vuosi';
  const date = new Date(subscription.nextPaymentDate).toLocaleDateString('fi-FI');
  const menuId = 'menu-' + subscription.id; // у каждой карточки свое меню
  const yearly = subscription.billingCycle === 'monthly' ? subscription.price * 12 : subscription.price;

  // popover открывается сам через popovertarget, js не нужен
  card.innerHTML = `
    <button class="menu-btn" popovertarget="${menuId}" aria-label="Valikko">⋮</button>
    <h2>${subscription.name}</h2>
    <p>${subscription.price} € / ${cycle}</p>
    <p>Seuraava maksu: ${date}</p>
    <details>
      <summary>Lisätietoja</summary>
      <p>Kategoria: ${subscription.category}</p>
      <p>Vuodessa: ${yearly.toFixed(2)} €</p>
    </details>
    <div class="menu" id="${menuId}" popover>
      <button class="edit-btn">Muokkaa</button>
      <button class="del-btn">Poista</button>
    </div>
  `;

  card.querySelector('.edit-btn').addEventListener('click', function() {
    openEdit(subscription);
  });

  card.querySelector('.del-btn').addEventListener('click', function() {
    deleteId = subscription.id;
    deleteDialog.showModal();
  });

  return card;
}

// add a card for subscription in list
function showSubscriptions(subscriptions) {
    list.innerHTML = '';
    subscriptions.forEach(function(subscription) {
        list.append(createCard(subscription));
    });
}

// поиск и фильтр
const search = document.querySelector('#search');
const filter = document.querySelector('#filter');
let allSubs = []; // все подписки с сервера, фильтрую уже их

function filterList() {
  const text = search.value.toLowerCase();
  const result = allSubs.filter(function(sub) {
    return sub.name.toLowerCase().includes(text) && (filter.value === '' || sub.category === filter.value);
  });
  showSubscriptions(result);
}

search.addEventListener('input', filterList);
filter.addEventListener('change', filterList);

async function init() {
  try {
    allSubs = await fetchSubscriptions();
    filterList();
  } catch (error) {
    // server is off or answered with error
    errorBox.textContent = 'Palvelimeen ei saada yhteyttä. Käynnistä palvelin ja päivitä sivu.';
    errorBox.hidden = false;
  }
}

init();

const form = document.querySelector('#add-form');

form.addEventListener('submit', async function(event) {
  event.preventDefault(); // dont reload the page

  const newSubscription = {
    name: document.querySelector('#name').value,
    category: document.querySelector('#category').value,
    price: Number(document.querySelector('#price').value),
    billingCycle: document.querySelector('#cycle').value,
    nextPaymentDate: document.querySelector('#date').value
  };

  try {
    const saved = await createSubscription(newSubscription);
    allSubs.push(saved);
    filterList();
    form.reset();
  } catch (error) {
    errorBox.textContent = 'Tilauksen lisääminen epäonnistui.';
    errorBox.hidden = false;
  }
});

// muokkaa
const editDialog = document.querySelector('#edit-dialog');
const editForm = document.querySelector('#edit-form');
let editId = null; // тут храню id подписки которую сейчас меняем

// заполняю форму старыми данными и открываю dialog
function openEdit(subscription) {
  editId = subscription.id;
  document.querySelector('#edit-name').value = subscription.name;
  document.querySelector('#edit-category').value = subscription.category;
  document.querySelector('#edit-price').value = subscription.price;
  document.querySelector('#edit-cycle').value = subscription.billingCycle;
  document.querySelector('#edit-date').value = subscription.nextPaymentDate;
  editDialog.showModal();
}

editForm.addEventListener('submit', async function(event) {
  event.preventDefault();

  const changes = {
    name: document.querySelector('#edit-name').value,
    category: document.querySelector('#edit-category').value,
    price: Number(document.querySelector('#edit-price').value),
    billingCycle: document.querySelector('#edit-cycle').value,
    nextPaymentDate: document.querySelector('#edit-date').value
  };

  try {
    await updateSubscription(editId, changes);
    editDialog.close();
    init(); // заново загружаю список, чтобы карточка обновилась
  } catch (error) {
    editDialog.close();
    errorBox.textContent = 'Tilauksen muokkaaminen epäonnistui.';
    errorBox.hidden = false;
  }
});

document.querySelector('#edit-cancel').addEventListener('click', function() {
  editDialog.close();
});

// poista
const deleteDialog = document.querySelector('#delete-dialog');
let deleteId = null;

document.querySelector('#delete-yes').addEventListener('click', async function() {
  deleteDialog.close();
  try {
    await deleteSubscription(deleteId);
    init();
  } catch (error) {
    errorBox.textContent = 'Tilauksen poistaminen epäonnistui.';
    errorBox.hidden = false;
  }
});

document.querySelector('#delete-no').addEventListener('click', function() {
  deleteDialog.close();
});
