'use strict';
(() => {
  const jurisdictions = [
    { id: 'null', name: 'North Meridian', region: 'abstract', setup: 0, annual: 49, note: 'Standard international account services.', perk: 'Entry-level package with no setup fee.' },
    { id: 'paperwork', name: 'Port Victoria', region: 'ocean', setup: 99, annual: 89, note: 'Established maritime service district.', perk: 'Account certificate and annual service summary.' },
    { id: 'caymant', name: 'Atlantic International Zone', region: 'ocean', setup: 149, annual: 129, note: 'International commercial service zone.', perk: 'Comprehensive jurisdiction documentation.' },
    { id: 'bermuda', name: 'Westhaven', region: 'ocean', setup: 199, annual: 149, note: 'Premium coastal account services.', perk: 'Extended service package with annual review.' },
    { id: 'republic', name: 'Saint Aurelia', region: 'abstract', setup: 79, annual: 59, note: 'Regional account administration.', perk: 'Structured annual service and fee schedule.' },
    { id: 'float', name: 'Coral Coast', region: 'abstract', setup: 32, annual: 64, note: 'Cost-effective account administration.', perk: 'Lower setup cost with standard annual maintenance.' }
  ];
  const tiers = { standard: { name: 'Standard', fee: 0 }, gold: { name: 'Gold', fee: 75 }, platinum: { name: 'Platinum', fee: 200 } };
  const $ = id => document.getElementById(id);
  const selected = new Set();
  const money = value => '$' + value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const lookup = id => jurisdictions.find(j => j.id === id) || jurisdictions[0];
  const localHost = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  document.querySelectorAll('[data-site]').forEach(link => {
    const name = link.dataset.site;
    link.href = localHost ? '/sites/' + name + '/' : 'https://' + name + '.mytishchi-capital.group';
  });
  function renderCatalog() {
    const filter = $('region-filter').value;
    const visible = jurisdictions.filter(j => filter === 'all' || (filter === 'budget' ? j.annual < 100 : j.region === filter));
    $('jurisdiction-rows').replaceChildren(...visible.map(j => {
      const row = document.createElement('tr');
      row.classList.toggle('selected', selected.has(j.id));
      const checkCell = document.createElement('td');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.dataset.jurisdiction = j.id;
      checkbox.checked = selected.has(j.id);
      checkbox.setAttribute('aria-label', 'Compare ' + j.name);
      checkbox.addEventListener('change', () => {
        if (checkbox.checked && selected.size >= 3) {
          checkbox.checked = false;
          $('comparison-result').textContent = 'Select no more than three jurisdictions. Remove one selection before adding another.';
          return;
        }
        checkbox.checked ? selected.add(j.id) : selected.delete(j.id);
        row.classList.toggle('selected', checkbox.checked);
        $('selection-count').textContent = selected.size + ' / 3 selected';
        renderComparison();
      });
      checkCell.append(checkbox);
      const nameCell = document.createElement('td');
      const link = document.createElement('a');
      link.href = '#open-account';
      link.textContent = j.name;
      link.addEventListener('click', () => { $('account-jurisdiction').value = j.id; });
      const note = document.createElement('small');
      note.textContent = j.note;
      nameCell.append(link, note);
      const setupCell = document.createElement('td');
      setupCell.textContent = '$' + j.setup;
      const annualCell = document.createElement('td');
      annualCell.textContent = '$' + j.annual;
      row.append(checkCell, nameCell, setupCell, annualCell);
      return row;
    }));
    $('selection-count').textContent = selected.size + ' / 3 selected';
  }
  function renderComparison() {
    const box = $('comparison-result');
    box.replaceChildren();
    if (!selected.size) {
      box.textContent = 'Select up to 3 jurisdictions to compare service fees and features.';
      return;
    }
    const heading = document.createElement('strong');
    heading.textContent = 'JURISDICTION COMPARISON — ' + selected.size + ' selection' + (selected.size === 1 ? '' : 's');
    const list = document.createElement('ul');
    for (const id of selected) {
      const j = lookup(id);
      const item = document.createElement('li');
      const name = document.createElement('b');
      name.textContent = j.name + ': ';
      item.append(name, 'first year ' + money(j.setup + j.annual) + ' USD. ' + j.perk);
      list.append(item);
    }
    box.append(heading, list, 'Standard-tier fees include setup and one year of jurisdiction service.');
  }
  $('region-filter').addEventListener('change', renderCatalog);
  $('compare-button').addEventListener('click', renderComparison);
  $('clear-comparison').addEventListener('click', () => {
    selected.clear();
    $('region-filter').value = 'all';
    renderCatalog();
    renderComparison();
  });
  document.querySelectorAll('[data-jurisdiction]').forEach(link => {
    link.addEventListener('click', () => {
      const id = link.dataset.jurisdiction;
      $('region-filter').value = 'all';
      $('account-jurisdiction').value = id;
      selected.clear();
      selected.add(id);
      renderCatalog();
      renderComparison();
    });
  });
  const initialAccountText = $('account-result').textContent;
  $('account-form').addEventListener('submit', event => {
    event.preventDefault();
    const j = lookup($('account-jurisdiction').value);
    const tier = tiers[$('account-tier').value] || tiers.standard;
    const bytes = new Uint32Array(2);
    if (globalThis.crypto?.getRandomValues) crypto.getRandomValues(bytes);
    else { bytes[0] = Math.floor(Math.random() * 0xffffffff); bytes[1] = Date.now() % 0xffffffff; }
    const code = 'OCI-' + bytes[0].toString(16).padStart(8, '0').toUpperCase() + '-' + bytes[1].toString(16).padStart(8, '0').toUpperCase();
    const box = $('account-result');
    box.classList.add('ready');
    box.replaceChildren();
    const label = document.createElement('span');
    label.className = 'certificate-label';
    label.textContent = 'OFFSHORE CAPITAL INTERNATIONAL · ACCOUNT CERTIFICATE';
    const number = document.createElement('strong');
    number.textContent = code;
    const details = document.createElement('div');
    details.textContent = j.name + ' · ' + tier.name + ' · Opening balance: $0.00';
    const note = document.createElement('p');
    note.textContent = 'Welcome to Offshore Capital International. Your certificate is available for this browser session.';
    box.append(label, number, details, note);
  });
  $('account-form').addEventListener('reset', () => {
    $('account-result').textContent = initialAccountText;
    $('account-result').classList.remove('ready');
  });
  jurisdictions.forEach(j => {
    const option = document.createElement('option');
    option.value = j.id;
    option.textContent = j.name;
    $('fee-jurisdiction').append(option);
  });
  function calculate(useDefaults = false) {
    const j = useDefaults ? jurisdictions[0] : lookup($('fee-jurisdiction').value);
    const tier = useDefaults ? tiers.standard : tiers[$('fee-tier').value] || tiers.standard;
    const years = useDefaults ? 1 : Number($('fee-years').value);
    const total = j.setup + (j.annual + tier.fee) * years;
    const output = $('fee-result');
    output.replaceChildren();
    const title = document.createElement('div');
    title.textContent = j.name + ' / ' + tier.name + ' / ' + years + ' year' + (years === 1 ? '' : 's');
    const result = document.createElement('strong');
    result.textContent = money(total) + ' USD';
    const breakdown = document.createElement('div');
    breakdown.textContent = money(j.setup) + ' setup + (' + money(j.annual) + ' maintenance + ' + money(tier.fee) + ' tier fee) × ' + years + '.';
    output.append(title, result, breakdown);
  }
  $('calculator-form').addEventListener('submit', event => { event.preventDefault(); calculate(); });
  $('calculator-form').addEventListener('reset', () => calculate(true));
  renderCatalog();
  calculate();
})();
