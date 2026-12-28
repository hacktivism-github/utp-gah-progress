import { fallbackData } from './config.js';
import { getModuleFilterGroup, renderSemesterSection } from './components.js';

let allModules = [];
let activeFilter = 'all';
let expanded = false;

async function loadDashboard() {
  let data;
  try {
    const res = await fetch('./assets/data/academic_progress.json?v=' + Date.now());
    if (!res.ok) throw new Error('Fetch failed');
    data = await res.json();
  } catch (err) {
    console.warn('Using fallbackData:', err);
    data = fallbackData;
  }

  allModules = data.modules || [];
  renderUI(data);
  bindControls();
}

function renderUI(data) {
  document.getElementById('student-name').textContent = data.student.name;
  document.getElementById('programme-name').textContent = data.student.programme;
  document.getElementById('institution-name').textContent = data.student.institution;
  document.getElementById('grade-scale').textContent = data.student.grade_scale || '0-20';
  document.getElementById('start-date').textContent = data.student.effective_registration || '-';

  let earnedCredits = 0;
  let completedCount = 0;
  let activeCount = 0;

  allModules.forEach(mod => {
    const group = getModuleFilterGroup(mod);
    if (group === 'passed') {
      earnedCredits += mod.credits || 0;
      completedCount++;
    } else if (group === 'inprogress') {
      activeCount++;
    }
  });

  const required = data.student.total_credits_required || 180;
  document.getElementById('earned-credits').textContent = `${earnedCredits} / ${required}`;
  document.getElementById('completed-modules').textContent = `${completedCount} / ${allModules.length}`;
  document.getElementById('active-modules').textContent = activeCount;
  document.getElementById('progress-fill').style.width = `${Math.min((earnedCredits / required) * 100, 100)}%`;

  renderSemesters();
}

function renderSemesters() {
  const container = document.getElementById('module-container');
  container.innerHTML = '';

  const filtered = activeFilter === 'all'
    ? allModules
    : allModules.filter(m => getModuleFilterGroup(m) === activeFilter);

  const semesters = [...new Set(allModules.map(m => m.semester))].sort((a, b) => a - b);

  semesters.forEach(sem => {
    const allSemModules = allModules.filter(m => m.semester === sem);
    const semModules = filtered.filter(m => m.semester === sem);
    if (activeFilter !== 'all' && semModules.length === 0) return;

    const section = renderSemesterSection(sem, semModules, {
      forceOpen: expanded || activeFilter !== 'all',
      showCount: activeFilter !== 'all',
      statusModules: allSemModules
    });
    container.appendChild(section);
  });
}

function bindControls() {
  const btns = document.querySelectorAll('#status-filters .filter-btn');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      renderSemesters();
    });
  });

  const toggleBtn = document.getElementById('toggle-all-btn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      expanded = !expanded;
      toggleBtn.textContent = expanded ? 'Collapse All' : 'Expand All';
      document.querySelectorAll('#module-container details.level-section').forEach(d => {
        d.open = expanded;
      });
    });
  }
}

document.addEventListener('DOMContentLoaded', loadDashboard);
