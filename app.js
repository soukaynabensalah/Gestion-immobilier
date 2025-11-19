document.addEventListener('DOMContentLoaded', function () {
  const DATA = {
    communes: [
      { id: "casablanca", nom: "Casablanca" },
      { id: "rabat", nom: "Rabat" },
      { id: "marrakech", nom: "Marrakech" },
      { id: "fes", nom: "Fès" },
      { id: "tanger", nom: "Tanger" },
      { id: "agadir", nom: "Agadir" }
    ],
    logements: JSON.parse(localStorage.getItem('logements')) || [
      {
        id: "l1",
        adresse: "12, Rue Ibn Sina, Casablanca",
        superficie: 60,
        loyerBase: 2500,
        type: "T2",
        communeId: "casablanca",
        signataireNom: "Soukayna Ben Salah",
        locataireEmail: "soukayna@example.com",
        locatairePhone: "+212612345678",
        dateEntree: "2025-01-15"
      },
      {
        id: "l2",
        adresse: "8, Avenue Hassan II, Rabat",
        superficie: 85,
        loyerBase: 3200,
        type: "T3",
        communeId: "rabat",
        signataireNom: "Youssef El Amrani",
        locataireEmail: "youssef@example.com",
        locatairePhone: "+212687654321",
        dateEntree: "2025-02-10"
      }
    ]
  };

  // Éléments DOM
  const addLogementForm = document.getElementById('addLogementForm');
  const logementsList = document.getElementById('logementsList');
  const searchInput = document.getElementById('searchInput');
  const clearSearch = document.getElementById('clearSearch');
  const filterToggle = document.getElementById('filterToggle');
  const filterSection = document.getElementById('filterSection');
  const applyFilters = document.getElementById('applyFilters');
  const resetFilters = document.getElementById('resetFilters');
  const toggleForm = document.getElementById('toggleForm');
  const formSection = document.querySelector('.collapsible-form');
  const tabs = document.querySelectorAll('.tab');
  const tabContents = document.querySelectorAll('.tab-content');
  const prevTab = document.getElementById('prevTab');
  const nextTab = document.getElementById('nextTab');
  const submitForm = document.getElementById('submitForm');
  const gridView = document.getElementById('gridView');
  const listView = document.getElementById('listView');
  const emptyState = document.getElementById('emptyState');
  const addFirstLogement = document.getElementById('addFirstLogement');
  const toast = document.getElementById('toast');
  const totalLogements = document.getElementById('totalLogements');
  const totalLoyer = document.getElementById('totalLoyer');

  let currentTab = 'info';
  let isFormCollapsed = false;
  let currentView = 'grid';
  let logements = [...DATA.logements];
  let filteredLogements = [...logements];

  initApp();

  function initApp() {
    renderLogements();
    updateStats();
    populateCommunes();

    addLogementForm.addEventListener('submit', handleAddLogement);
    searchInput.addEventListener('input', handleSearch);
    clearSearch.addEventListener('click', clearSearchInput);
    filterToggle.addEventListener('click', toggleFilterSection);
    applyFilters.addEventListener('click', applyFilter);
    resetFilters.addEventListener('click', resetFilter);
    toggleForm.addEventListener('click', toggleFormVisibility);
    prevTab.addEventListener('click', goToPreviousTab);
    nextTab.addEventListener('click', goToNextTab);
    gridView.addEventListener('click', () => switchView('grid'));
    listView.addEventListener('click', () => switchView('list'));
    addFirstLogement.addEventListener('click', expandFormAndScroll);

    initTabs();
  }

  function initTabs() {
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const tabId = tab.getAttribute('data-tab');
        switchTab(tabId);
      });
    });
  }

  function switchTab(tabId) {
    tabs.forEach(tab => tab.classList.remove('active'));
    tabContents.forEach(content => content.classList.remove('active'));

    document.querySelector(`.tab[data-tab="${tabId}"]`).classList.add('active');
    document.getElementById(`tab-${tabId}`).classList.add('active');

    currentTab = tabId;
    updateTabButtons();
  }

  function updateTabButtons() {
    if (currentTab === 'info') {
      prevTab.style.display = 'none';
      nextTab.style.display = 'flex';
      submitForm.style.display = 'none';
    } else if (currentTab === 'locataire') {
      prevTab.style.display = 'flex';
      nextTab.style.display = 'none';
      submitForm.style.display = 'flex';
    }
  }

  function goToPreviousTab() {
    switchTab('info');
  }

  function goToNextTab() {
    const adresse = document.getElementById('adresse').value.trim();
    const superficie = document.getElementById('superficie').value;
    const loyerBase = document.getElementById('loyerBase').value;
    const type = document.getElementById('type').value.trim();
    const communeId = document.getElementById('communeId').value;

    if (!adresse || !superficie || !loyerBase || !type || !communeId) {
      showToast('Veuillez remplir tous les champs obligatoires.', 'error');
      return;
    }

    switchTab('locataire');
  }

  function handleAddLogement(e) {
    e.preventDefault();

    const editingId = addLogementForm.dataset.editingId;
    const adresse = document.getElementById('adresse').value.trim();
    const superficie = document.getElementById('superficie').value;
    const loyerBase = document.getElementById('loyerBase').value;
    const type = document.getElementById('type').value.trim();
    const communeId = document.getElementById('communeId').value;
    const signataireNom = document.getElementById('signataireNom').value.trim();
    const locataireEmail = document.getElementById('locataireEmail').value.trim();
    const locatairePhone = document.getElementById('locatairePhone').value.trim();
    const dateEntree = document.getElementById('dateEntree').value;

    if (!adresse || !superficie || !loyerBase || !type || !communeId) {
      showToast('Veuillez remplir tous les champs obligatoires.', 'error');
      return;
    }

    if (signataireNom && editingId === undefined) {
      if (logements.some(l => l.signataireNom === signataireNom && l.id !== editingId)) {
        showToast('Ce locataire a déjà un logement !', 'error');
        return;
      }
    }

    const logementData = {
      adresse,
      superficie: parseInt(superficie, 10),
      loyerBase: parseInt(loyerBase, 10),
      type,
      communeId,
      signataireNom,
      locataireEmail,
      locatairePhone,
      dateEntree,
      dateAjout: editingId
        ? logements.find(l => l.id === editingId)?.dateAjout || new Date().toISOString()
        : new Date().toISOString()
    };

    if (editingId) {
      const index = logements.findIndex(l => l.id === editingId);
      logementData.id = editingId;
      logements[index] = logementData;
      delete addLogementForm.dataset.editingId;
      showToast('Logement mis à jour avec succès.', 'success');
    } else {
      logementData.id = Date.now().toString();
      logements.push(logementData);
      showToast('Logement ajouté avec succès.', 'success');
    }

    localStorage.setItem('logements', JSON.stringify(logements));
    addLogementForm.reset();
    switchTab('info');
    filteredLogements = [...logements];
    renderLogements();
    updateStats();

    if (!editingId && isFormCollapsed) toggleFormVisibility();
  }

  function renderLogements() {
    if (filteredLogements.length === 0) {
      logementsList.style.display = 'none';
      emptyState.style.display = 'block';
      return;
    }

    emptyState.style.display = 'none';
    logementsList.style.display = 'grid';
    logementsList.className = `logements-grid ${currentView}-view`;

    logementsList.innerHTML = filteredLogements.map(logement => `
      <div class="logement-card">
        <h3>
          ${escapeHtml(logement.adresse.split(',')[0])}
          <span class="logement-type">${escapeHtml(logement.type)}</span>
        </h3>
        <p><i class="fas fa-map-marker-alt"></i> ${escapeHtml(logement.adresse)}</p>
        <p><i class="fas fa-ruler-combined"></i> ${logement.superficie} m²</p>
        <p><i class="fas fa-city"></i> ${escapeHtml(getCommuneName(logement.communeId))}</p>
        <p class="locataire"><i class="fas fa-user"></i> ${escapeHtml(logement.signataireNom)}</p>
        <div class="loyer">
          <span>${logement.loyerBase.toLocaleString('fr-MA')} MAD/mois</span>
          <div class="logement-actions">
            <button class="action-btn edit" data-id="${logement.id}">
              <i class="fas fa-edit"></i>
            </button>
            <button class="action-btn delete" data-id="${logement.id}">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
        ${logement.dateEntree ? `<p class="date-entree"><i class="fas fa-calendar-day"></i> Entrée : ${new Date(logement.dateEntree).toLocaleDateString('fr-FR')}</p>` : ''}
      </div>
    `).join('');

    document.querySelectorAll('.action-btn.edit').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        editLogement(id);
      });
    });

    document.querySelectorAll('.action-btn.delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        deleteLogement(id);
      });
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function getCommuneName(communeId) {
    const commune = DATA.communes.find(c => c.id === communeId);
    return commune ? commune.nom : 'Inconnue';
  }

  function populateCommunes() {
    const select = document.getElementById('communeId');
    const filterSelect = document.getElementById('filterVille');

    DATA.communes.forEach(commune => {
      const opt = document.createElement('option');
      opt.value = commune.id;
      opt.textContent = commune.nom;
      select.appendChild(opt);

      const filterOpt = document.createElement('option');
      filterOpt.value = commune.id;
      filterOpt.textContent = commune.nom;
      filterSelect.appendChild(filterOpt);
    });
  }

  function editLogement(id) {
    const logement = logements.find(l => l.id === id);
    if (!logement) return;

    document.getElementById('adresse').value = logement.adresse;
    document.getElementById('superficie').value = logement.superficie;
    document.getElementById('loyerBase').value = logement.loyerBase;
    document.getElementById('type').value = logement.type;
    document.getElementById('communeId').value = logement.communeId;
    document.getElementById('signataireNom').value = logement.signataireNom;
    document.getElementById('locataireEmail').value = logement.locataireEmail;
    document.getElementById('locatairePhone').value = logement.locatairePhone;
    document.getElementById('dateEntree').value = logement.dateEntree;

    addLogementForm.dataset.editingId = id;

    if (isFormCollapsed) toggleFormVisibility();
    switchTab('info');
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
  }

  function deleteLogement(id) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce logement ?')) {
      logements = logements.filter(logement => logement.id !== id);
      filteredLogements = filteredLogements.filter(logement => logement.id !== id);
      localStorage.setItem('logements', JSON.stringify(logements));
      renderLogements();
      updateStats();
      showToast('Logement supprimé avec succès.', 'success');
    }
  }

  function handleSearch() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    clearSearch.style.display = searchTerm ? 'flex' : 'none';

    filteredLogements = logements.filter(logement =>
      logement.adresse.toLowerCase().includes(searchTerm) ||
      logement.communeId.toLowerCase().includes(searchTerm) ||
      logement.type.toLowerCase().includes(searchTerm) ||
      (logement.signataireNom && logement.signataireNom.toLowerCase().includes(searchTerm))
    );

    renderLogements();
  }

  function clearSearchInput() {
    searchInput.value = '';
    clearSearch.style.display = 'none';
    filteredLogements = [...logements];
    renderLogements();
  }

  function toggleFilterSection() {
    const isHidden = filterSection.style.display === 'none' || !filterSection.style.display;
    filterSection.style.display = isHidden ? 'block' : 'none';
    filterToggle.innerHTML = isHidden
      ? '<i class="fas fa-filter"></i> Masquer les filtres'
      : '<i class="fas fa-filter"></i> Filtres';
  }

  function applyFilter() {
    const villeFilter = document.getElementById('filterVille').value;
    const typeFilter = document.getElementById('filterType').value;
    const loyerMaxFilter = document.getElementById('filterLoyerMax').value;

    filteredLogements = logements.filter(logement => {
      if (villeFilter && logement.communeId !== villeFilter) return false;
      if (typeFilter && logement.type !== typeFilter) return false;
      if (loyerMaxFilter && logement.loyerBase > parseInt(loyerMaxFilter, 10)) return false;
      return true;
    });

    renderLogements();
    showToast('Filtres appliqués.', 'success');
  }

  function resetFilter() {
    document.getElementById('filterVille').value = '';
    document.getElementById('filterType').value = '';
    document.getElementById('filterLoyerMax').value = '';
    filteredLogements = [...logements];
    renderLogements();
    showToast('Filtres réinitialisés.', 'success');
  }

  function toggleFormVisibility() {
    isFormCollapsed = !isFormCollapsed;
    if (isFormCollapsed) {
      formSection.classList.add('collapsed');
      toggleForm.innerHTML = '<i class="fas fa-chevron-up"></i>';
    } else {
      formSection.classList.remove('collapsed');
      toggleForm.innerHTML = '<i class="fas fa-chevron-down"></i>';
    }
  }

  function expandFormAndScroll() {
    if (isFormCollapsed) toggleFormVisibility();
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
  }

  function switchView(view) {
    currentView = view;
    gridView.classList.toggle('active', view === 'grid');
    listView.classList.toggle('active', view === 'list');
    renderLogements();
  }

  function updateStats() {
    totalLogements.textContent = logements.length;
    const total = logements.reduce((sum, logement) => sum + logement.loyerBase, 0);
    totalLoyer.textContent = total.toLocaleString('fr-MA') + ' MAD';
  }

  function showToast(message, type = 'info') {
    toast.textContent = message;
    toast.className = 'toast';
    toast.classList.add(type);
    toast.classList.add('show');

    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }
});