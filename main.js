/* =========================
   main.js － 職缺結果頁 (HyperUI 模板對應版)
   ========================= */

(function (win, doc) {
  const gridEl = doc.getElementById('jobCardsContainer');
  const summaryEl = doc.getElementById('resultsSummary');
  const scheduleBtn = doc.getElementById('schedule-result-btn');
  const pagerEl = doc.getElementById('pagination-container');

  const PAGE_SIZE = 9;
  const EXCLUDED_SKILLS = new Set(['Excel', 'Word', '中文打字20~50', '不拘', 'N/A', '']);
  const state = {
    list: Array.isArray(win.allJobsData) ? win.allJobsData : [],
    page: 1,
    selected: new Set(),
  };

  function parseSkills(str) {
    if (!str) return [];
    return String(str).split(',').map(s => s.trim()).filter(s => s && !EXCLUDED_SKILLS.has(s));
  }
  function uniq(arr) { return Array.from(new Set(arr)); }
  function paginate(arr, page = 1, size = PAGE_SIZE) {
    const start = (page - 1) * size;
    return arr.slice(start, start + size);
  }
  function fmtText(v, fallback = '未提供') {
    return (v === undefined || v === null || String(v).trim() === '') ? fallback : String(v);
  }

  function renderSummary() {
    const total = state.list.length;
    const selCount = state.selected.size;
    summaryEl.textContent = `共找到 ${total} 筆職缺${selCount ? `（已選 ${selCount} 筆）` : ''}`;
  }

  function renderPager() {
    const total = state.list.length;
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (pages <= 1) {
      pagerEl.innerHTML = '';
      return;
    }
    
    let html = '<ol class="flex justify-center gap-1 text-xs font-medium list-none">';

    const isFirstPage = state.page === 1;
    html += `
      <li>
        <button data-page="${state.page - 1}" 
           class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-900 rtl:rotate-180"
           ${isFirstPage ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''}>
          <span class="sr-only">上一頁</span>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd" />
          </svg>
        </button>
      </li>`;

    for (let i = 1; i <= pages; i++) {
      const isActive = i === state.page;
      html += `
        <li>
          <button data-page="${i}" class="block h-8 w-8 rounded-lg border text-center leading-8 ${isActive ? 'border-teal-600 bg-teal-600 text-white' : 'border-gray-200 bg-white text-gray-900'}">
            ${i}
          </button>
        </li>`;
    }

    const isLastPage = state.page === pages;
    html += `
      <li>
        <button data-page="${state.page + 1}"
           class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-900 rtl:rotate-180"
           ${isLastPage ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''}>
          <span class="sr-only">下一頁</span>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd" />
          </svg>
        </button>
      </li>`;

    html += '</ol>';
    pagerEl.innerHTML = html;
    
    pagerEl.querySelectorAll('button[data-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        if(btn.disabled) return;
        const p = Number(btn.dataset.page);
        if (p > 0 && p <= pages && p !== state.page) {
          state.page = p;
          render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });
  }

  function jobCardHTML(job, id, isSelected) {
    const title = fmtText(job.jobTitle);
    const company = fmtText(job.companyName, '');
    const salary = fmtText(job.salary);
    const loc = fmtText(job.location);
    const link = job.jobLink ? String(job.jobLink) : '';
    const skills = parseSkills(job.skills).slice(0, 4);

    return `
      <article class="group relative block h-full bg-white border ${isSelected ? 'border-teal-600 shadow-teal-500/10' : 'border-gray-200'} shadow-sm rounded-lg transition hover:shadow-lg">
        <label class="absolute end-4 top-4 z-10 rounded-full bg-white p-1.5 text-gray-900 transition hover:text-gray-900/75">
          <input type="checkbox" class="job-select h-4 w-4 rounded-md border-gray-300 text-teal-600 focus:ring-teal-500" data-id="${id}" ${isSelected ? 'checked' : ''} />
        </label>
        
        <div class="p-6">
          <p class="text-sm font-medium text-gray-500">${company}</p>
          <h3 class="mt-1 text-lg font-bold text-gray-900">${title}</h3>

          <div class="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-600">
            <span><i class="fa-solid fa-location-dot mr-1.5"></i>${loc}</span>
            <span><i class="fa-solid fa-sack-dollar mr-1.5"></i>${salary}</span>
          </div>

          ${skills.length > 0 ? `
            <div class="mt-4 flex flex-wrap gap-1">
              ${skills.map(s => `
                <span class="whitespace-nowrap rounded-full bg-teal-100 px-2.5 py-0.5 text-xs text-teal-700">
                  ${s}
                </span>
              `).join('')}
            </div>
          ` : ''}
        </div>
        
        ${link && link !== '#' ? `
          <a href="${link}" target="_blank" rel="noopener" class="absolute inset-0" aria-label="查看 ${title} 詳情"></a>
        ` : ''}
      </article>`;
  }

  function bindCardEvents() {
    gridEl.querySelectorAll('.job-select').forEach(cb => {
      cb.addEventListener('change', (e) => {
        e.stopPropagation();
        const id = Number(cb.dataset.id);
        if (cb.checked) {
          state.selected.add(id);
        } else {
          state.selected.delete(id);
        }
        renderGrid();
        updateScheduleBtnState();
        renderSummary();
      });
    });
  }

  function renderGrid() {
    const pageList = paginate(state.list, state.page, PAGE_SIZE);
    if (!pageList.length) {
      gridEl.innerHTML = `<p class="text-gray-500 md:col-span-2 lg:col-span-3">目前沒有可顯示的職缺。</p>`;
      return;
    }

    gridEl.innerHTML = pageList.map((job, i) => {
      const globalId = (state.page - 1) * PAGE_SIZE + i;
      return jobCardHTML(job, globalId, state.selected.has(globalId));
    }).join('');

    bindCardEvents();
  }

  function updateScheduleBtnState() {
    const hasSelection = state.selected.size > 0;
    if (scheduleBtn) {
      scheduleBtn.disabled = !hasSelection;
      const buttonText = scheduleBtn.querySelector('span');
      if(buttonText) {
          buttonText.textContent = hasSelection ? `排課結果 (${state.selected.size})` : '排課結果';
      }
    }
  }

  function collectSelectedSkills() {
    const skills = [];
    state.selected.forEach(id => {
      const job = state.list[id];
      if (job && job.skills) {
        parseSkills(job.skills).forEach(s => skills.push(s));
      }
    });
    return uniq(skills);
  }

  if (scheduleBtn) {
    scheduleBtn.addEventListener('click', () => {
      const skills = collectSelectedSkills();
      if (!skills.length) {
        alert('請先勾選至少 1 個包含技能的職缺！');
        return;
      }
      if (typeof win.SchedulerWizard !== 'undefined' && win.SchedulerWizard.open) {
        win.SchedulerWizard.open({
          startFromSkills: true,
          categories: [],
          skills: skills,
          hours: 5,
          budget: 5000,
          durationMonths: 0,
          durationWeeks: 0,
        });
      } else {
        alert('找不到排課精靈 (wizard.js)，請確認已正確載入。');
      }
    });
  }

  function render() {
    if (!Array.isArray(state.list) || !state.list.length) {
      summaryEl.textContent = '無法載入職缺資料。';
      gridEl.innerHTML = '';
      pagerEl.innerHTML = '';
      if(scheduleBtn) scheduleBtn.disabled = true;
      return;
    }
    renderSummary();
    renderGrid();
    renderPager();
    updateScheduleBtnState();
  }

  render();

})(window, document);