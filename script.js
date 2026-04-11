// ── Default config ──
  const DEFAULTS = {
    expoTitle: 'Expo Title',
    expoDate: 'Month 00-00',
    interests: ['Product A', 'Product B', 'Service A', 'Service B', 'Solution X', 'Others'],
    staff: ['Staff 1', 'Staff 2', 'Staff 3', 'Staff 4'],
    reportEmailTo: '',
    reportEmailCc: ''
  };

  // ── Default admins ──
  const DEFAULT_ADMINS = [
    { userId: 'admin', name: 'Administrator', password: 'admin1234', createdAt: new Date().toLocaleString('en-PH', { hour12: true }) }
  ];

  // ── Load persisted data ──
  let entries = JSON.parse(localStorage.getItem('systech_expo_entries') || '[]');
  let config  = JSON.parse(localStorage.getItem('systech_expo_config')  || 'null') || { ...DEFAULTS };
  let admins  = JSON.parse(localStorage.getItem('systech_expo_admins')  || 'null') || DEFAULT_ADMINS;

  // Current logged-in admin
  let currentAdmin = null;

  function saveConfig()  { localStorage.setItem('systech_expo_config',  JSON.stringify(config));  }
  function saveAdmins()  { localStorage.setItem('systech_expo_admins',  JSON.stringify(admins));  }

  // ── Screens ──
  function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateCount() {
    const el = document.getElementById('entry-count');
    if (el) el.textContent = entries.length;
  }

  function acceptDisclaimer() {
    renderInterestPills();
    renderStaffOptions();
    showScreen('screen-form');
    updateCount();
  }

  function declineDisclaimer() {
    showScreen('screen-declined');
  }

  // ── Dynamic interest pills ──
  function renderInterestPills() {
    const container = document.getElementById('interests');
    container.innerHTML = '';
    config.interests.forEach(item => {
      const label = document.createElement('label');
      label.className = 'check-pill';
      label.innerHTML = `<input type="checkbox" value="${item}" /><span>${item}</span>`;
      label.addEventListener('click', function () {
        const cb = this.querySelector('input[type=checkbox]');
        cb.checked = !cb.checked;
        this.classList.toggle('selected', cb.checked);
      });
      container.appendChild(label);
    });
  }

  // ── Dynamic staff dropdown ──
  function renderStaffOptions() {
    const sel = document.getElementById('f-assisted');
    sel.innerHTML = '<option value="">— Select staff member —</option>';
    config.staff.forEach(name => {
      const opt = document.createElement('option');
      opt.value = name;
      opt.textContent = name;
      sel.appendChild(opt);
    });
  }

  // ── Expo title ──
  function applyExpoTitle() {
    document.getElementById('header-brand').textContent = config.expoTitle;
    document.getElementById('header-date').textContent = config.expoDate || '';
    document.title = config.expoTitle + ' — Visitor Registration';
  }

  // ── Validation ──
  function getChecked(containerId) {
    return Array.from(
      document.querySelectorAll('#' + containerId + ' input[type=checkbox]:checked')
    ).map(c => c.value);
  }

  function setError(fieldId, errId, show) {
    const field = document.getElementById(fieldId);
    const err   = document.getElementById(errId);
    if (show) {
      field && field.classList.add('err');
      err   && err.classList.add('show');
    } else {
      field && field.classList.remove('err');
      err   && err.classList.remove('show');
    }
  }

  function validate() {
    let ok = true;
    const v = id => document.getElementById(id) ? document.getElementById(id).value : '';
    const required = [
      { f: 'f-firstname', e: 'err-firstname', test: v => v.trim() !== '' },
      { f: 'f-lastname',  e: 'err-lastname',  test: v => v.trim() !== '' },
      { f: 'f-company',   e: 'err-company',   test: v => v.trim() !== '' },
      { f: 'f-phone',     e: 'err-phone',     test: v => v.trim() !== '' },
      { f: 'f-email',     e: 'err-email',     test: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) },
      { f: 'f-assisted',  e: 'err-assisted',  test: v => v !== '' },
    ];
    required.forEach(r => {
      const val  = v(r.f);
      const pass = r.test(val);
      setError(r.f, r.e, !pass);
      if (!pass) ok = false;
    });
    const interests  = getChecked('interests');
    const noInterest = interests.length === 0;
    document.getElementById('err-interests').classList.toggle('show', noInterest);
    if (noInterest) ok = false;
    return ok;
  }

  // ── Submit ──
  function submitForm() {
    if (!validate()) return;
    const entry = {
      timestamp:    new Date().toLocaleString('en-PH', { hour12: true }),
      first_name:   document.getElementById('f-firstname').value.trim(),
      last_name:    document.getElementById('f-lastname').value.trim(),
      company:      document.getElementById('f-company').value.trim(),
      designation:  document.getElementById('f-designation').value.trim(),
      email:        document.getElementById('f-email').value.trim(),
      phone:        document.getElementById('f-phone').value.trim(),
      interested_in: getChecked('interests').join(', '),
      assisted_by:  document.getElementById('f-assisted').value,
    };
    entries.push(entry);
    localStorage.setItem('systech_expo_entries', JSON.stringify(entries));
    document.getElementById('success-name').textContent =
      'Thank you, ' + entry.first_name + ' ' + entry.last_name + '! Your registration has been recorded.';
    showScreen('screen-success');
  }

  // ── Next visitor ──
  function nextVisitor() {
    ['f-firstname','f-lastname','f-company','f-designation','f-email','f-phone'].forEach(id => {
      document.getElementById(id).value = '';
      document.getElementById(id).classList.remove('err');
    });
    document.getElementById('f-assisted').value = '';
    document.getElementById('f-assisted').classList.remove('err');
    document.querySelectorAll('.check-pill').forEach(p => {
      p.querySelector('input').checked = false;
      p.classList.remove('selected');
    });
    document.querySelectorAll('.error-msg').forEach(e => e.classList.remove('show'));
    showScreen('screen-disclaimer');
    updateCount();
  }

  // ── Admin Login ──
  function doAdminLogin() {
    const userId = document.getElementById('admin-userid').value.trim();
    const pw     = document.getElementById('admin-password').value;
    const alert  = document.getElementById('login-alert');

    const found = admins.find(a => a.userId === userId && a.password === pw);
    if (found) {
      alert.classList.remove('show');
      document.getElementById('admin-userid').value   = '';
      document.getElementById('admin-password').value = '';
      currentAdmin = found;
      openAdminPanel();
    } else {
      alert.classList.add('show');
    }
  }

  function adminLogout() {
    currentAdmin = null;
    showScreen('screen-disclaimer');
  }

  function openAdminPanel() {
    document.getElementById('admin-expo-title').value  = config.expoTitle;
    document.getElementById('admin-expo-date').value   = config.expoDate || '';
    document.getElementById('report-email-to').value   = config.reportEmailTo || '';
    document.getElementById('report-email-cc').value   = config.reportEmailCc || '';
    renderAdminInterests();
    renderAdminStaff();
    renderAdminEntries();
    renderAdminAccounts();
    document.getElementById('admin-entry-count').textContent = entries.length;

    const sub = document.getElementById('admin-panel-sub');
    if (sub && currentAdmin) {
      sub.textContent = 'Logged in as: ' + (currentAdmin.name || currentAdmin.userId);
    }

    showScreen('screen-admin-panel');
  }

  function saveExpoSettings() {
    const titleVal = document.getElementById('admin-expo-title').value.trim();
    const dateVal  = document.getElementById('admin-expo-date').value.trim();
    if (!titleVal) return;
    config.expoTitle = titleVal;
    config.expoDate  = dateVal;
    saveConfig();
    applyExpoTitle();
    flashNotice('notice-title');
  }

  function saveExpoTitle() {
    const val = document.getElementById('admin-expo-title').value.trim();
    if (!val) return;
    config.expoTitle = val;
    saveConfig();
    applyExpoTitle();
    flashNotice('notice-title');
  }

  function saveEmailSettings() {
    config.reportEmailTo = document.getElementById('report-email-to').value.trim();
    config.reportEmailCc = document.getElementById('report-email-cc').value.trim();
    saveConfig();
    flashNotice('notice-email-settings');
  }

  // ── Admin: Interests ──
  function renderAdminInterests() {
    const list = document.getElementById('admin-interest-list');
    list.innerHTML = '';
    config.interests.forEach((item, i) => {
      const tag = document.createElement('div');
      tag.className = 'tag-item';
      tag.innerHTML = `<span>${item}</span><button class="tag-remove" onclick="removeInterest(${i})" title="Remove">×</button>`;
      list.appendChild(tag);
    });
  }

  function addInterest() {
    const input = document.getElementById('admin-interest-input');
    const val   = input.value.trim();
    if (!val) return;
    config.interests.push(val);
    saveConfig();
    input.value = '';
    renderAdminInterests();
    flashNotice('notice-interests');
  }

  function removeInterest(i) {
    config.interests.splice(i, 1);
    saveConfig();
    renderAdminInterests();
    flashNotice('notice-interests');
  }

  // ── Admin: Staff ──
  function renderAdminStaff() {
    const list = document.getElementById('admin-staff-list');
    list.innerHTML = '';
    if (config.staff.length === 0) {
      list.innerHTML = '<div style="font-size:13px; color:var(--text-hint);">No staff added yet.</div>';
      return;
    }
    config.staff.forEach((name, i) => {
      const item = document.createElement('div');
      item.className = 'staff-item';
      item.innerHTML = `<span class="staff-item-name">${name}</span><button class="staff-remove" onclick="removeStaff(${i})">Remove</button>`;
      list.appendChild(item);
    });
  }

  function addStaff() {
    const input = document.getElementById('admin-staff-input');
    const val   = input.value.trim();
    if (!val) return;
    config.staff.push(val);
    saveConfig();
    input.value = '';
    renderAdminStaff();
    flashNotice('notice-staff');
  }

  function removeStaff(i) {
    config.staff.splice(i, 1);
    saveConfig();
    renderAdminStaff();
    flashNotice('notice-staff');
  }

  // ── Admin: Password (legacy — kept for inline edit) ──
  function changePassword() {}

  // ── Admin Accounts Management ──
  function renderAdminAccounts() {
    const list  = document.getElementById('admin-accounts-list');
    const count = document.getElementById('admin-accounts-count');
    if (!list) return;
    count.textContent = admins.length;

    if (admins.length === 0) {
      list.innerHTML = '<div style="font-size:13px; color:var(--text-hint); margin-bottom:1rem;">No admin accounts found.</div>';
      return;
    }

    list.innerHTML = admins.map((a, i) => `
      <div class="admin-account-item" id="acct-row-${i}">
        <div class="acct-info">
          <div class="acct-userid">${a.userId}
            ${currentAdmin && a.userId === currentAdmin.userId ? '<span class="acct-you-badge">You</span>' : ''}
          </div>
          <div class="acct-meta">${a.name ? a.name + ' · ' : ''}Added ${a.createdAt || '—'}</div>
        </div>
        <div class="acct-actions">
          <button class="sm" onclick="toggleEditAdmin(${i})">Edit</button>
          ${(currentAdmin && a.userId !== currentAdmin.userId) ? `<button class="sm" style="color:var(--red); border-color:var(--red);" onclick="removeAdminAccount(${i})">Remove</button>` : ''}
        </div>
      </div>
      <div class="acct-edit-form" id="acct-edit-${i}" style="display:none;">
        <div class="form-grid" style="margin:10px 0 8px;">
          <div class="field">
            <label>Display Name</label>
            <input type="text" id="edit-name-${i}" value="${a.name || ''}" placeholder="Display name" />
          </div>
          <div class="field">
            <label>New Password</label>
            <input type="password" id="edit-pw-${i}" placeholder="Leave blank to keep current" />
          </div>
          <div class="field full">
            <label>Confirm Password</label>
            <input type="password" id="edit-pw2-${i}" placeholder="Confirm new password" />
          </div>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="sm primary" onclick="saveEditAdmin(${i})">Save Changes</button>
          <button class="sm" onclick="toggleEditAdmin(${i})">Cancel</button>
        </div>
        <div class="save-notice" id="notice-edit-${i}" style="margin-top:8px;">✓ Account updated.</div>
        <div class="error-msg" id="err-edit-${i}" style="margin-top:6px;"></div>
      </div>
    `).join('');
  }

  function toggleEditAdmin(i) {
    const form = document.getElementById('acct-edit-' + i);
    form.style.display = form.style.display === 'none' ? 'block' : 'none';
  }

  function saveEditAdmin(i) {
    const name  = document.getElementById('edit-name-' + i).value.trim();
    const pw    = document.getElementById('edit-pw-'   + i).value;
    const pw2   = document.getElementById('edit-pw2-'  + i).value;
    const errEl = document.getElementById('err-edit-'  + i);
    errEl.style.display = 'none'; errEl.classList.remove('show');

    if (pw && pw !== pw2) {
      errEl.textContent = 'Passwords do not match.';
      errEl.classList.add('show'); errEl.style.display = 'block';
      return;
    }

    admins[i].name = name;
    if (pw) admins[i].password = pw;

    if (currentAdmin && currentAdmin.userId === admins[i].userId) {
      currentAdmin = admins[i];
    }

    saveAdmins();
    flashNotice('notice-edit-' + i);
    setTimeout(() => {
      toggleEditAdmin(i);
      renderAdminAccounts();
    }, 1500);
  }

  function addAdminAccount() {
    const userId = document.getElementById('new-admin-userid').value.trim();
    const name   = document.getElementById('new-admin-name').value.trim();
    const pw     = document.getElementById('new-admin-pw').value;
    const pw2    = document.getElementById('new-admin-pw2').value;

    let ok = true;
    if (!userId) { setError('new-admin-userid', 'err-new-userid', true); ok = false; }
    else           setError('new-admin-userid', 'err-new-userid', false);
    if (!pw)     { setError('new-admin-pw',     'err-new-pw',     true); ok = false; }
    else           setError('new-admin-pw',     'err-new-pw',     false);

    const err2 = document.getElementById('err-new-pw2');
    if (pw !== pw2) {
      err2.textContent = 'Passwords do not match.';
      err2.classList.add('show'); ok = false;
    } else {
      err2.classList.remove('show');
    }

    if (ok && admins.find(a => a.userId === userId)) {
      const errEl = document.getElementById('err-new-userid');
      errEl.textContent = 'This User ID is already taken.';
      errEl.classList.add('show'); ok = false;
    }

    if (!ok) return;

    admins.push({
      userId,
      name,
      password: pw,
      createdAt: new Date().toLocaleString('en-PH', { hour12: true })
    });
    saveAdmins();

    ['new-admin-userid','new-admin-name','new-admin-pw','new-admin-pw2'].forEach(id => {
      document.getElementById(id).value = '';
    });

    renderAdminAccounts();
    flashNotice('notice-admin-added');
  }

  function removeAdminAccount(i) {
    const target = admins[i];
    if (!confirm('Remove admin "' + target.userId + '"? This cannot be undone.')) return;
    admins.splice(i, 1);
    saveAdmins();
    renderAdminAccounts();
  }

  // ── Admin: Entries Table ──
  function renderAdminEntries() {
    const tbody = document.getElementById('admin-entries-body');
    if (entries.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" class="no-entries">No entries yet.</td></tr>';
      return;
    }
    tbody.innerHTML = entries.map((e, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${e.first_name} ${e.last_name}</td>
        <td>${e.company}</td>
        <td>${e.email}</td>
        <td>${e.interested_in}</td>
        <td>${e.assisted_by}</td>
        <td style="white-space:nowrap; color:var(--text-muted);">${e.timestamp}</td>
        <td>
          <button class="sm" style="color: var(--red); border-color: var(--red); padding: 4px 8px;" onclick="removeSingleEntry(${i})">
            Delete
          </button>
        </td>
      </tr>
    `).join('');
  }

  function removeSingleEntry(index) {
    if (!confirm('Are you sure you want to delete this specific entry?')) return;
    entries.splice(index, 1);
    localStorage.setItem('systech_expo_entries', JSON.stringify(entries));
    renderAdminEntries();
    document.getElementById('admin-entry-count').textContent = entries.length;
    updateCount();
  }

  function clearAllEntries() {
    if (!confirm('Are you sure you want to delete ALL visitor entries? This cannot be undone.')) return;
    entries = [];
    localStorage.removeItem('systech_expo_entries');
    renderAdminEntries();
    document.getElementById('admin-entry-count').textContent = 0;
    updateCount();
  }

  // ── Utility: flash notice ──
  function flashNotice(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2500);
  }

  // ── Export to Excel ──
  function buildExcelFile() {
    const headers = [
      'Timestamp','First Name','Last Name','Company Name',
      'Designation','Email Address','Cellphone Number',
      'Interested In','Assisted By'
    ];
    const rows = entries.map(e => [
      e.timestamp, e.first_name, e.last_name, e.company,
      e.designation, e.email, e.phone, e.interested_in, e.assisted_by
    ]);
    const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    ws['!cols'] = [
      { wch: 22 }, { wch: 18 }, { wch: 18 }, { wch: 28 },
      { wch: 22 }, { wch: 30 }, { wch: 18 }, { wch: 40 }, { wch: 20 }
    ];
    const range = XLSX.utils.decode_range(ws['!ref']);
    for (let C = range.s.c; C <= range.e.c; C++) {
      const addr = XLSX.utils.encode_cell({ r: 0, c: C });
      if (!ws[addr]) continue;
      ws[addr].s = { font: { bold: true } };
    }
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Visitors Log');
    return wb;
  }

  function getExcelFilename() {
    const today = new Date().toLocaleDateString('en-PH').replace(/\//g, '-');
    return config.expoTitle.replace(/\s+/g,'_') + '_Visitors_' + today + '.xlsx';
  }

  function exportExcel() {
    if (entries.length === 0) {
      alert('No entries yet.');
      return;
    }
    const wb       = buildExcelFile();
    const filename = getExcelFilename();

    // Try standard download first (works in browsers)
    // Fall back to base64 data URI anchor click (works in most WebViews)
    try {
      XLSX.writeFile(wb, filename);
    } catch(e) {
      const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'base64' });
      const a     = document.createElement('a');
      a.href     = 'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,' + wbout;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  }

  function sendEmailWithExcel() {
    if (entries.length === 0) {
      alert('No entries yet to send.');
      return;
    }

    const to = config.reportEmailTo || '';
    if (!to) {
      alert('Please set a recipient email in "Email Report Settings" first.');
      return;
    }

    // Step 1: trigger Excel download (WebView-safe)
    const wb       = buildExcelFile();
    const filename = getExcelFilename();
    try {
      XLSX.writeFile(wb, filename);
    } catch(e) {
      const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'base64' });
      const a     = document.createElement('a');
      a.href     = 'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,' + wbout;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }

    // Step 2: build email content
    const today   = new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
    const subject = encodeURIComponent(config.expoTitle + ' — Visitor Report (' + today + ')');
    const body    = encodeURIComponent(
      'Hi,\n\n' +
      'Please find attached the visitor log for ' + config.expoTitle + ' as of ' + today + '.\n\n' +
      'Total registrations: ' + entries.length + '\n' +
      'File: ' + filename + '\n\n' +
      '(Attach the downloaded Excel file before sending.)\n\n' +
      'Regards'
    );
    const ccParam = config.reportEmailCc ? '&cc=' + encodeURIComponent(config.reportEmailCc) : '';

    // Step 3: open Gmail — try app deep link first, fall back to web URL, then mailto
    setTimeout(() => {
      const gmailApp = 'googlegmail://co?to=' + encodeURIComponent(to) + '&subject=' + subject + '&body=' + body;
      const gmailWeb = 'https://mail.google.com/mail/?view=cm&to=' + encodeURIComponent(to) + ccParam + '&su=' + subject + '&body=' + body;
      const mailtoUrl = 'mailto:' + encodeURIComponent(to) + '?subject=' + subject + ccParam + '&body=' + body;

      // Detect if running inside Median/WebView (no window.open support)
      const isWebView = !window.navigator.userAgent.includes('Chrome') ||
                        typeof window.median !== 'undefined' ||
                        window.navigator.userAgent.includes('wv');

      if (isWebView) {
        // Try Gmail app deep link; if it fails after a short wait, fall back to mailto
        const fallbackTimer = setTimeout(() => {
          window.location.href = mailtoUrl;
        }, 1500);

        window.location.href = gmailApp;

        // Cancel fallback if page loses focus (means Gmail app opened)
        window.addEventListener('blur', () => clearTimeout(fallbackTimer), { once: true });
      } else {
        // Normal browser — open Gmail web in new tab
        window.open(gmailWeb, '_blank');
      }
    }, 800);
  }

  // ── Init ──
  applyExpoTitle();
  updateCount();
