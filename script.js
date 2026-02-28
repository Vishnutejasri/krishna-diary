let entries = JSON.parse(localStorage.getItem('diaryEntries')) || [];
let editingId = null;
let selectedMood = '😊';

const titleInput = document.getElementById('title');
const contentInput = document.getElementById('content');
const saveBtn = document.getElementById('saveBtn');
const searchInput = document.getElementById('search');
const entriesDiv = document.getElementById('entries');
const darkToggle = document.getElementById('darkToggle');
const wordCount = document.getElementById('wordCount');

// Initialize
document.body.insertAdjacentHTML('afterbegin', `
  <div class="mood-selector" style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; padding: 20px; border-radius: 15px; box-shadow: 0 10px 30px rgba(0,0,0,0.3); display: none; z-index: 1000;">
    <button class="mood-btn" data-mood="😊">😊</button>
    <button class="mood-btn" data-mood="😐">😐</button>
    <button class="mood-btn" data-mood="😢">😢</button>
    <button class="mood-btn" data-mood="😡">😡</button>
  </div>
`);

const moodSelector = document.querySelector('.mood-selector');
const moodBtns = document.querySelectorAll('.mood-btn');

// Add mood selector to card
document.querySelector('.card').insertAdjacentHTML('afterbegin', `
  <div class="mood-selector">
    <button class="mood-btn active" data-mood="😊">😊</button>
    <button class="mood-btn" data-mood="😐">😐</button>
    <button class="mood-btn" data-mood="😢">😢</button>
    <button class="mood-btn" data-mood="😡">😡</button>
  </div>
`);

document.querySelectorAll('.mood-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedMood = btn.dataset.mood;
  });
});

// Dark mode
if (localStorage.getItem('darkMode') === 'true') {
  document.body.classList.add('dark');
  darkToggle.textContent = '☀️';
}

darkToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  darkToggle.textContent = isDark ? '☀️' : '🌙';
  localStorage.setItem('darkMode', isDark);
});

// Word count
contentInput.addEventListener('input', () => {
  const words = contentInput.value.trim().split(/\s+/).filter(w => w).length;
  wordCount.textContent = `${words} word${words !== 1 ? 's' : ''}`;
});

// Save entry
saveBtn.addEventListener('click', () => {
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();
  
  if (!title || !content) {
    alert('Please fill in both title and content');
    return;
  }

  if (editingId) {
    const entry = entries.find(e => e.id === editingId);
    entry.title = title;
    entry.content = content;
    entry.mood = selectedMood;
    editingId = null;
    saveBtn.textContent = 'Save Entry';
  } else {
    entries.unshift({
      id: Date.now(),
      title,
      content,
      mood: selectedMood,
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    });
  }

  localStorage.setItem('diaryEntries', JSON.stringify(entries));
  titleInput.value = '';
  contentInput.value = '';
  wordCount.textContent = '0 words';
  document.querySelector('.mood-btn[data-mood="😊"]').click();
  renderEntries();
});

// Search
searchInput.addEventListener('input', () => {
  renderEntries(searchInput.value.toLowerCase());
});

// Render entries
function renderEntries(searchTerm = '') {
  const filtered = entries.filter(e => 
    e.title.toLowerCase().includes(searchTerm) ||
    e.content.toLowerCase().includes(searchTerm) ||
    e.date.toLowerCase().includes(searchTerm)
  );

  entriesDiv.innerHTML = filtered.map(entry => `
    <div class="entry">
      <div class="entry-header">
        <div class="entry-title">${entry.title}</div>
        <div class="entry-meta">
          <span>${entry.mood}</span>
          <span>${entry.date}</span>
        </div>
      </div>
      <div class="entry-content">${entry.content}</div>
      <div class="entry-actions">
        <button class="edit-btn" onclick="editEntry(${entry.id})">✏️ Edit</button>
        <button class="delete-btn" onclick="deleteEntry(${entry.id})">🗑️ Delete</button>
      </div>
    </div>
  `).join('');
}

// Edit entry
function editEntry(id) {
  const entry = entries.find(e => e.id === id);
  titleInput.value = entry.title;
  contentInput.value = entry.content;
  selectedMood = entry.mood;
  document.querySelector(`.mood-btn[data-mood="${entry.mood}"]`).click();
  editingId = id;
  saveBtn.textContent = 'Update Entry';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  contentInput.dispatchEvent(new Event('input'));
}

// Delete entry
function deleteEntry(id) {
  if (confirm('Delete this entry?')) {
    entries = entries.filter(e => e.id !== id);
    localStorage.setItem('diaryEntries', JSON.stringify(entries));
    renderEntries();
  }
}

renderEntries();
