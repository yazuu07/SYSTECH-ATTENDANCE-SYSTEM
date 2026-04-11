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

  // ── CSV / Excel helpers ──
  function buildCsvContent() {
    const headers = ['Timestamp','First Name','Last Name','Company Name','Designation','Email Address','Cellphone Number','Interested In','Assisted By'];
    const escape  = v => '"' + String(v || '').replace(/"/g, '""') + '"';
    const rows    = entries.map(e => [
      e.timestamp, e.first_name, e.last_name, e.company,
      e.designation, e.email, e.phone, e.interested_in, e.assisted_by
    ].map(escape).join(','));
    return [headers.map(escape).join(','), ...rows].join('\r\n');
  }

  function getExcelFilename() {
    const today = new Date().toLocaleDateString('en-PH').replace(/\//g, '-');
    return config.expoTitle.replace(/\s+/g,'_') + '_Visitors_' + today;
  }

  function buildExcelFile() {
    const headers = ['Timestamp','First Name','Last Name','Company Name','Designation','Email Address','Cellphone Number','Interested In','Assisted By'];
    const rows    = entries.map(e => [
      e.timestamp, e.first_name, e.last_name, e.company,
      e.designation, e.email, e.phone, e.interested_in, e.assisted_by
    ]);
    const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    ws['!cols'] = [{ wch:22 },{ wch:18 },{ wch:18 },{ wch:28 },{ wch:22 },{ wch:30 },{ wch:18 },{ wch:40 },{ wch:20 }];
    const range = XLSX.utils.decode_range(ws['!ref']);
    for (let C = range.s.c; C <= range.e.c; C++) {
      const addr = XLSX.utils.encode_cell({ r:0, c:C });
      if (ws[addr]) ws[addr].s = { font: { bold: true } };
    }
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Visitors Log');
    return wb;
  }

  // Try every possible download method in sequence
  function tryDownload(wb, filename) {
    // Method 1: standard XLSX.writeFile (works in desktop browsers)
    try { XLSX.writeFile(wb, filename + '.xlsx'); return true; } catch(e) {}

    // Method 2: Blob URL (works in modern mobile browsers)
    try {
      const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      const blob  = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url   = URL.createObjectURL(blob);
      const a     = document.createElement('a');
      a.href = url; a.download = filename + '.xlsx';
      document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(url); document.body.removeChild(a); }, 1000);
      return true;
    } catch(e) {}

    // Method 3: base64 data URI (some WebViews)
    try {
      const b64 = XLSX.write(wb, { bookType: 'xlsx', type: 'base64' });
      const a   = document.createElement('a');
      a.href     = 'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,' + b64;
      a.download = filename + '.xlsx';
      document.body.appendChild(a); a.click();
      document.body.removeChild(a);
      return true;
    } catch(e) {}

    // Method 4: CSV via data URI (broadest WebView support)
    try {
      const csv = buildCsvContent();
      const a   = document.createElement('a');
      a.href     = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
      a.download = filename + '.csv';
      document.body.appendChild(a); a.click();
      document.body.removeChild(a);
      return true;
    } catch(e) {}

    return false; // all methods failed
  }

  function exportExcel() {
    if (entries.length === 0) { alert('No entries yet.'); return; }
    const ok = tryDownload(buildExcelFile(), getExcelFilename());
    if (!ok) {
      // Last resort: show export modal with copy-to-clipboard
      showExportModal();
    }
  }

  // ── Export Modal (fallback for WebViews that block all downloads) ──
  function showExportModal() {
    const csv     = buildCsvContent();
    const today   = new Date().toLocaleDateString('en-PH', { year:'numeric', month:'long', day:'numeric' });
    const existing = document.getElementById('export-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'export-modal';
    modal.innerHTML = `
      <div id="export-modal-backdrop" onclick="closeExportModal()" style="position:fixed;inset:0;background:rgba(0,0,0,0.45);z-index:1000;"></div>
      <div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);
                  background:#fff;border-radius:12px;padding:1.5rem;width:90%;max-width:500px;
                  max-height:80vh;display:flex;flex-direction:column;z-index:1001;box-shadow:0 8px 32px rgba(0,0,0,0.18);">
        <div style="font-size:16px;font-weight:600;margin-bottom:4px;">Export Visitor Data</div>
        <div style="font-size:13px;color:#6b6b67;margin-bottom:1rem;">
          ${entries.length} entries as of ${today}. Copy the CSV below and paste into Excel or Google Sheets.
        </div>
        <textarea id="export-csv-text" readonly
          style="flex:1;min-height:180px;font-size:11px;font-family:monospace;
                 border:0.5px solid #ccc;border-radius:8px;padding:10px;
                 resize:none;background:#f9f9f9;color:#222;line-height:1.5;"
        >${csv}</textarea>
        <div style="display:flex;gap:8px;margin-top:1rem;">
          <button class="primary" style="flex:1;" onclick="copyExportCsv()">📋 Copy CSV</button>
          <button style="flex:1;" onclick="closeExportModal()">Close</button>
        </div>
        <div id="copy-notice" style="display:none;font-size:12px;color:#2e7d32;margin-top:8px;text-align:center;">✓ Copied! Paste into Excel or Google Sheets.</div>
      </div>`;
    document.body.appendChild(modal);
  }

  function copyExportCsv() {
    const ta = document.getElementById('export-csv-text');
    ta.select();
    try {
      document.execCommand('copy');
    } catch(e) {
      navigator.clipboard && navigator.clipboard.writeText(ta.value);
    }
    const notice = document.getElementById('copy-notice');
    if (notice) { notice.style.display = 'block'; setTimeout(() => notice.style.display = 'none', 3000); }
  }

  function closeExportModal() {
    const m = document.getElementById('export-modal');
    if (m) m.remove();
  }

  function sendEmailWithExcel() {
    if (entries.length === 0) { alert('No entries yet to send.'); return; }

    const to = config.reportEmailTo || '';
    if (!to) { alert('Please set a recipient email in "Email Report Settings" first.'); return; }

    // Try to download the file first
    tryDownload(buildExcelFile(), getExcelFilename());

    const today    = new Date().toLocaleDateString('en-PH', { year:'numeric', month:'long', day:'numeric' });
    const filename = getExcelFilename();
    const subject  = encodeURIComponent(config.expoTitle + ' — Visitor Report (' + today + ')');
    const body     = encodeURIComponent(
      'Hi,\n\n' +
      'Please find attached the visitor log for ' + config.expoTitle + ' as of ' + today + '.\n\n' +
      'Total registrations: ' + entries.length + '\n' +
      'File: ' + filename + '.xlsx\n\n' +
      '(Attach the downloaded Excel file before sending.)\n\n' +
      'Regards'
    );
    const ccParam = config.reportEmailCc ? '&cc=' + encodeURIComponent(config.reportEmailCc) : '';

    setTimeout(() => {
      const isWebView = /wv|WebView/.test(navigator.userAgent) ||
                        (typeof window.median !== 'undefined') ||
                        (/Android/.test(navigator.userAgent) && !/Chrome\/[.0-9]*/.test(navigator.userAgent));

      if (isWebView) {
        // Try Gmail app deep link, fall back to mailto
        const fallback = setTimeout(() => {
          window.location.href = 'mailto:' + encodeURIComponent(to) + '?subject=' + subject + ccParam + '&body=' + body;
        }, 1500);
        window.addEventListener('blur', () => clearTimeout(fallback), { once: true });
        window.location.href = 'googlegmail://co?to=' + encodeURIComponent(to) + '&subject=' + subject + '&body=' + body;
      } else {
        window.open('https://mail.google.com/mail/?view=cm&to=' + encodeURIComponent(to) + ccParam + '&su=' + subject + '&body=' + body, '_blank');
      }
    }, 800);
  }

  // ── Init ──
  applyExpoTitle();
  updateCount();
