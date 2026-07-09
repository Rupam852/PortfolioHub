// Firebase-based app.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getDatabase, ref, push, set, remove, onValue } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyDYEyR0u2E_bsD-xIgTjOf9Nfz7GA7cURI",
  authDomain: "protfolio-hub-1de9f.firebaseapp.com",
  projectId: "protfolio-hub-1de9f",
  storageBucket: "protfolio-hub-1de9f.firebasestorage.app",
  messagingSenderId: "901851318284",
  appId: "1:901851318284:web:68bc88e265a8edc4f10629",
  databaseURL: "https://protfolio-hub-1de9f-default-rtdb.firebaseio.com/"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// DOM elements
const els = {
  cards: document.getElementById('cardsContainer'),
  noResults: document.getElementById('noResults'),
  search: document.getElementById('searchInput'),
  filter: document.getElementById('filterSelect'),
  addBtn: document.getElementById('addBtn'),
  title: document.getElementById('titleInput'),
  type: document.getElementById('typeSelect'),
  description: document.getElementById('descriptionInput'),
  details: document.getElementById('detailsInput')
};

let allItems = [];

// Render items
function renderItems(items = allItems) {
  els.cards.innerHTML = '';
  if (items.length === 0) {
    els.noResults.classList.remove('hidden');
    return;
  }
  els.noResults.classList.add('hidden');
  items.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'bg-white p-4 rounded-2xl shadow-md hover:shadow-xl transition';
    card.innerHTML = `
      <h3 class="font-bold text-lg mb-2">${item.title}</h3>
      <p class="text-sm text-gray-600 mb-1"><strong>Type:</strong> ${item.type}</p>
      <p class="text-gray-700 mb-2">${item.description}</p>
      <p class="text-gray-500 text-sm">${item.details}</p>
      <button class="mt-2 bg-red-500 text-white px-2 py-1 rounded size-sm" onclick="deleteItem('${item.id}')">Delete</button>
    `;
    els.cards.appendChild(card);
  });
}

// Fetch items from Firebase (real-time)
const itemsRef = ref(db, "items");
onValue(itemsRef, (snapshot) => {
  const data = snapshot.val() || {};
  allItems = Object.keys(data).map(id => ({ id, ...data[id] }));
  renderItems();
});

// Add new item
function addItem() {
  const newItem = {
    title: els.title.value.trim(),
    type: els.type.value,
    description: els.description.value.trim(),
    details: els.details.value.trim()
  };
  if (!newItem.title) return alert('Title is required');

  const newRef = push(itemsRef);
  set(newRef, newItem).then(() => console.log('Item added successfully'))
    .catch(err => console.error('Error adding item:', err));

  els.title.value = els.description.value = els.details.value = '';
}

// Delete item
window.deleteItem = function(id) {
  remove(ref(db, "items/" + id));
}

// Search + Filter
function filterAndSearch() {
  const query = els.search.value.toLowerCase();
  const filter = els.filter.value;
  let filtered = allItems.filter(item =>
    (filter === 'All' || item.type === filter) &&
    (item.title.toLowerCase().includes(query) ||
     item.description.toLowerCase().includes(query) ||
     item.details.toLowerCase().includes(query))
  );
  renderItems(filtered);
}

// Events
els.addBtn.addEventListener('click', addItem);
els.search.addEventListener('input', filterAndSearch);
els.filter.addEventListener('change', filterAndSearch);
