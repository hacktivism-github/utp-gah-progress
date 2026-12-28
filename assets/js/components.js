function getResultClass(result) {
  if (result === 'Pass' || result === 'Aprovado' || result === 'Creditação') return 'result-pass';
  if (result === 'Pending' || result === 'Em curso' || result.toLowerCase().includes('avaliação')) return 'result-pending';
  return 'result-fail';
}

export function getModuleFilterGroup(mod) {
  if (mod.status === 'Passed' || mod.status === 'Recognised Prior Learning' || mod.status === 'Aprovado' || mod.status === 'Creditação') return 'passed';
  if (mod.status.includes('In Progress') || mod.status.includes('Em Curso') || mod.status.toLowerCase().includes('avaliação')) return 'inprogress';
  if (mod.status.includes('Failed') || mod.status.includes('Reprovado')) return 'failed';
  return 'notstarted';
}

export function getSemesterStatus(modules) {
  if (!Array.isArray(modules) || modules.length === 0) {
    return { label: 'Not Started', badgeClass: 'badge-notstarted' };
  }
  const done = modules.filter(m => m.status === 'Passed' || m.status === 'Recognised Prior Learning' || m.status === 'Aprovado' || m.status === 'Creditação').length;
  if (done === modules.length) return { label: 'Completed', badgeClass: 'badge-passed' };
  if (done >= 1 || modules.some(m => getModuleFilterGroup(m) === 'inprogress')) {
    return { label: 'In Progress', badgeClass: 'badge-inprogress' };
  }
  return { label: 'Not Started', badgeClass: 'badge-notstarted' };
}

export function renderAttemptsTable(attempts) {
  const rows = attempts.map(att => `
    <tr>
      <td>${att.session}${att.date ? ` <span class="module-meta">(${att.date})</span>` : ''}</td>
      <td>${att.continuous ?? (att.type || '-')}</td>
      <td>${att.exam ?? '-'}</td>
      <td><strong>${att.final_mark ?? '-'}</strong></td>
      <td><span class="${getResultClass(att.result)}">${att.result}</span></td>
    </tr>
  `).join('');

  return `
    <div class="table-scroll">
      <table class="attempts-table">
        <thead>
          <tr>
            <th>Session</th>
            <th>Avaliação Contínua</th>
            <th>Exame</th>
            <th>Nota Final</th>
            <th>Resultado</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

export function renderModuleCard(mod) {
  let badgeClass = 'badge-notstarted';
  const group = getModuleFilterGroup(mod);
  if (group === 'passed') badgeClass = (mod.status === 'Recognised Prior Learning' || mod.status === 'Creditação') ? 'badge-rpl' : 'badge-passed';
  else if (group === 'inprogress') badgeClass = 'badge-inprogress';
  else if (group === 'failed') badgeClass = 'badge-failed';

  const hoursText = mod.hours_per_week ? ` · ${mod.hours_per_week}h/sem` : '';
  const optionsSubtext = mod.options ? `<div class="subtext-muted"><strong>Opções:</strong> ${mod.options}</div>` : '';
  const notesSubtext = mod.notes ? `<div class="subtext-muted"><em>${mod.notes}</em></div>` : '';

  const card = document.createElement('div');
  card.className = 'module-card';
  card.dataset.filterGroup = group;

  card.innerHTML = `
    <details>
      <summary class="module-header">
        <div>
          <span class="module-code">${mod.code}</span>
          <span class="module-title">${mod.title}</span>
          <span class="module-meta">(S${mod.semester} · ${mod.credits} ECTS${hoursText})</span>
          ${optionsSubtext}
          ${notesSubtext}
        </div>
        <div><span class="badge ${badgeClass}">${mod.status}</span></div>
      </summary>
      ${Array.isArray(mod.attempts) && mod.attempts.length > 0 ? renderAttemptsTable(mod.attempts) : ''}
    </details>
  `;
  return card;
}

export function renderSemesterSection(semester, modules, options = {}) {
  const { forceOpen = false, showCount = false, statusModules = modules } = options;
  const section = document.createElement('details');
  section.className = 'level-section';
  if (forceOpen) section.open = true;

  const credits = modules.reduce((sum, m) => sum + (m.credits || 0), 0);
  const metaText = showCount ? `${modules.length} UC · ${credits} ECTS` : `${credits} ECTS`;
  const status = getSemesterStatus(statusModules);

  const summary = document.createElement('summary');
  summary.className = 'level-summary';
  summary.innerHTML = `
    <span>${semester}º Semestre</span>
    <span class="level-summary-right">
      <span class="level-summary-meta">${metaText}</span>
      <span class="badge ${status.badgeClass}">${status.label}</span>
    </span>
  `;

  const list = document.createElement('div');
  list.className = 'module-list';
  modules.forEach(m => list.appendChild(renderModuleCard(m)));

  section.appendChild(summary);
  section.appendChild(list);
  return section;
}
