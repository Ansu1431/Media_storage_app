// Navigation logic
const showLoginBtn = document.getElementById('showLogin');
const showSignupBtn = document.getElementById('showSignup');
const showUploadBtn = document.getElementById('showUpload');
const logoutBtn = document.getElementById('logoutBtn');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const uploadForm = document.getElementById('uploadForm');
const mediaSection = document.getElementById('mediaSection');
const status = document.getElementById('status');
const uploadStatus = document.getElementById('uploadStatus');
const mediaList = document.getElementById('mediaList');
const globalMsg = document.getElementById('globalMsg');

function showForm(form) {
  globalMsg.style.display = 'none';
  loginForm.classList.add('hidden');
  signupForm.classList.add('hidden');
  uploadForm.classList.add('hidden');
  mediaSection.classList.add('hidden');
  showLoginBtn.classList.remove('active');
  showSignupBtn.classList.remove('active');
  showUploadBtn.classList.remove('active');
  if (form === 'login') {
    loginForm.classList.remove('hidden');
    showLoginBtn.classList.add('active');
    status.textContent = '';
  } else if (form === 'signup') {
    signupForm.classList.remove('hidden');
    showSignupBtn.classList.add('active');
    status.textContent = '';
  } else if (form === 'upload') {
    uploadForm.classList.remove('hidden');
    mediaSection.classList.remove('hidden');
    showUploadBtn.classList.add('active');
    uploadStatus.textContent = '';
  }
}

showLoginBtn.onclick = () => showForm('login');
showSignupBtn.onclick = () => showForm('signup');
showUploadBtn.onclick = () => showForm('upload');
logoutBtn.onclick = () => {
  localStorage.removeItem('token');
  showUploadBtn.classList.add('hidden');
  logoutBtn.classList.add('hidden');
  showLoginBtn.classList.remove('hidden');
  showSignupBtn.classList.remove('hidden');
  showForm('login');
};

// Show upload if already logged in
if (localStorage.getItem('token')) {
  showUploadBtn.classList.remove('hidden');
  logoutBtn.classList.remove('hidden');
  showLoginBtn.classList.add('hidden');
  showSignupBtn.classList.add('hidden');
  showForm('upload');
  loadMedia();
} else {
  showForm('login');
}

// Login logic
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(loginForm);
  const data = Object.fromEntries(formData.entries());
  try {
    const res = await fetch('http://localhost:5000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    if (res.ok) {
      showGlobalMsg('Login successful!');
      localStorage.setItem('token', result.token);
      showUploadBtn.classList.remove('hidden');
      logoutBtn.classList.remove('hidden');
      showLoginBtn.classList.add('hidden');
      showSignupBtn.classList.add('hidden');
      showForm('upload');
      loadMedia();
    } else {
      status.textContent = result.error || 'Login failed';
      status.style.color = 'red';
    }
  } catch (err) {
    status.textContent = 'Login failed';
    status.style.color = 'red';
  }
});

// Signup logic
signupForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(signupForm);
  const data = Object.fromEntries(formData.entries());
  try {
    const res = await fetch('http://localhost:5000/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    if (res.ok) {
      signupForm.reset();
      showForm('login');
      setTimeout(() => showGlobalMsg('Signup successful! Please log in to upload images.'), 100);
    } else {
      status.textContent = result.error || 'Signup failed';
      status.style.color = 'red';
    }
  } catch (err) {
    status.textContent = 'Signup failed';
    status.style.color = 'red';
  }
});

// Upload logic
uploadForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(uploadForm);
  const type = document.getElementById('mediaType').value;
  const endpoint =
    type === 'image'
      ? 'http://localhost:5000/api/upload-image'
      : 'http://localhost:5000/api/upload-video';
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      body: formData,
    });
    const text = await res.text();
    uploadStatus.textContent = text;
    uploadStatus.style.color = 'green';
    uploadForm.reset();
    loadMedia();
  } catch (err) {
    uploadStatus.textContent = 'Upload failed';
    uploadStatus.style.color = 'red';
  }
});

// Load media
async function loadMedia() {
  mediaList.innerHTML = '<li>Loading...</li>';
  const [images, videos] = await Promise.all([
    fetch('http://localhost:5000/api/images').then(r => r.json()),
    fetch('http://localhost:5000/api/videos').then(r => r.json())
  ]);
  mediaList.innerHTML = '';
  images.forEach(item => {
    const li = document.createElement('li');
    li.innerHTML = `🖼️ Image - ${item._id}
      <a class="download-link" href="http://localhost:5000/api/image/${item._id}" download>Download</a>`;
    mediaList.appendChild(li);
  });
  videos.forEach(item => {
    const li = document.createElement('li');
    li.innerHTML = `🎥 Video - ${item._id}
      <a class="download-link" href="http://localhost:5000/api/video/${item._id}" download>Download</a>`;
    mediaList.appendChild(li);
  });
}

// Show a global message for success
function showGlobalMsg(msg) {
  globalMsg.textContent = msg;
  globalMsg.style.display = 'block';
  setTimeout(() => {
    globalMsg.style.display = 'none';
  }, 4000);
} 