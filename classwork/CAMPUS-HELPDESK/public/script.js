const API_URL = '/api/requests';

const form = document.getElementById('request-form');
const listEl = document.getElementById('requests-list');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');

const fields = ['studentName', 'email', 'category', 'description', 'priority'];

// ---------- GET all requests ----------
async function loadRequests() {
  try {
    const res = await fetch(API_URL);
    const requests = await res.json();
    renderRequests(requests);
  } catch (err) {
    listEl.innerHTML = '<p class="empty">Could not load requests.</p>';
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function renderRequests(requests) {
  if (requests.length === 0) {
    listEl.innerHTML = '<p class="empty">No requests submitted yet.</p>';
    return;
  }

  listEl.innerHTML = requests.slice().reverse().map(r => `
    <div class="request ${r.priority}">
      <h3>${escapeHtml(r.category)} <span class="badge">${r.priority}</span>
          <span class="badge" style="background:#555">${r.status}</span></h3>
      <p>${escapeHtml(r.description)}</p>
      <p class="meta">By ${escapeHtml(r.studentName)} (${escapeHtml(r.email)}) &middot;
         ${new Date(r.createdAt).toLocaleString()}</p>
      <div class="request-actions">
        <select onchange="updateStatus(${r.id}, this.value)">
          ${['Pending', 'In Progress', 'Resolved'].map(s =>
            `<option ${s === r.status ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
        <button class="edit" onclick="editRequest(${r.id})">Edit</button>
        <button class="delete" onclick="deleteRequest(${r.id})">Delete</button>
      </div>
    </div>
  `).join('');
}

// ---------- POST / PUT (submit form) ----------
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const data = {};
  fields.forEach(f => data[f] = document.getElementById(f).value.trim());

  const id = document.getElementById('request-id').value;
  const url = id ? `${API_URL}/${id}` : API_URL;
  const method = id ? 'PUT' : 'POST';

  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (!res.ok) {
      const err = await res.json();
      alert(err.message);
      return;
    }

    resetForm();
    loadRequests();
  } catch (err) {
    alert('Something went wrong. Is the server running?');
  }
});

// ---------- Load a request into the form for editing ----------
async function editRequest(id) {
  const res = await fetch(`${API_URL}/${id}`);   // GET one
  const r = await res.json();

  document.getElementById('request-id').value = r.id;
  fields.forEach(f => document.getElementById(f).value = r[f]);

  formTitle.textContent = 'Edit Request';
  submitBtn.textContent = 'Update Request';
  cancelBtn.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ---------- PUT (status only) ----------
async function updateStatus(id, status) {
  await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  loadRequests();
}

// ---------- DELETE ----------
async function deleteRequest(id) {
  if (!confirm('Delete this request?')) return;
  await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
  loadRequests();
}

function resetForm() {
  form.reset();
  document.getElementById('request-id').value = '';
  document.getElementById('priority').value = 'Medium';
  formTitle.textContent = 'Submit a Request';
  submitBtn.textContent = 'Submit Request';
  cancelBtn.classList.add('hidden');
}

cancelBtn.addEventListener('click', resetForm);

loadRequests();
