// --- MOCK DATABASE ---
const mockData = {
  stories: [
    {
      id: 'US-01',
      title: 'Quản lý Danh sách Công việc (Todo List)',
      desc: 'Là một thành viên dự án, tôi muốn tạo và cập nhật các công việc hàng ngày của mình, để cả team nắm được tiến độ dự án.',
      ac: [
        'Cho phép thêm mới công việc với tên và mô tả.',
        'Cho phép cập nhật trạng thái công việc: Chưa làm -> Đang làm -> Hoàn thành.'
      ]
    },
    {
      id: 'US-02',
      title: 'Tích hợp Đăng nhập Tập trung VNPT ID',
      desc: 'Là một kiểm toán viên/nhân viên VNPT, tôi muốn đăng nhập bằng VNPT ID (SSO), để bảo mật thông tin và đồng bộ tài khoản.',
      ac: [
        'Đăng nhập thành công chuyển hướng về Dashboard dự án.',
        'Token bảo mật phải được xác thực qua cơ chế PKCE.'
      ]
    }
  ],
  tasks: [
    {
      id: 'TASK-1',
      storyId: 'US-01',
      title: 'Thiết kế lược đồ cơ sở dữ liệu lưu trữ Task (PostgreSQL)',
      status: 'todo',
      owner: 'Developer Agent'
    },
    {
      id: 'TASK-2',
      storyId: 'US-01',
      title: 'Viết API endpoint CRUD cho danh sách Task (FastAPI)',
      status: 'todo',
      owner: 'Developer Agent'
    },
    {
      id: 'TASK-3',
      storyId: 'US-02',
      title: 'Cấu hình tích hợp Client OAuth2 OIDC cho VNPT ID SSO',
      status: 'todo',
      owner: 'Developer Agent'
    },
    {
      id: 'TASK-4',
      storyId: 'US-02',
      title: 'Phát triển giao diện đăng nhập và callback trên Frontend',
      status: 'todo',
      owner: 'Developer Agent'
    }
  ],
  tests: [
    {
      id: 'TC-01',
      title: 'Kiểm thử Thêm mới công việc (US-01)',
      steps: [
        'Truy cập màn hình Dashboard.',
        'Click nút "Thêm mới", nhập tên task và bấm lưu.'
      ],
      expected: 'Task mới xuất hiện trong danh sách với trạng thái mặc định "Chưa làm" (Pending).'
    },
    {
      id: 'TC-02',
      title: 'Kiểm thử Đăng nhập qua VNPT ID (US-02)',
      steps: [
        'Click nút "Đăng nhập VNPT ID".',
        'Nhập tài khoản hợp lệ trên cổng đăng nhập tập trung.'
      ],
      expected: 'Đăng nhập thành công và chuyển hướng về trang chủ hiển thị đúng email người dùng.'
    }
  ]
};

// Application State
let activeTab = 'kanban';
let currentTasks = [];
let executionInterval = null;

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initTrigger();
  
  // Nạp sẵn dữ liệu giao diện ngay khi vừa tải trang (chạy ra giao diện luôn)
  currentTasks = JSON.parse(JSON.stringify(mockData.tasks));
  renderKanban();
  renderUserStories();
  renderTestCases();
  writeLog('Hệ thống đã nạp sẵn dữ liệu mặc định từ task.md và design.md.', 'system');
});

// --- TAB SWITCHING ---
function initTabs() {
  const tabs = ['kanban', 'stories', 'tests', 'logs'];
  tabs.forEach(tab => {
    document.getElementById(`tab-${tab}`).addEventListener('click', () => {
      activeTab = tab;
      
      // Update tab header UI
      document.querySelectorAll('.tabs-header .tab-btn').forEach(el => el.classList.remove('active'));
      document.getElementById(`tab-${tab}`).classList.add('active');
      
      // Toggle tab content panels
      document.querySelectorAll('.tab-content-container .tab-content').forEach(el => el.classList.add('hidden'));
      document.getElementById(`content-${tab}`).classList.remove('hidden');
    });
  });
}

function clearBoard() {
  currentTasks = [];
  renderKanban();
  
  document.getElementById('stories-container').innerHTML = `
    <div style="text-align: center; padding: 40px; color: var(--text-secondary);">
      <i class="la la-clipboard-list" style="font-size: 48px; color: var(--text-muted); margin-bottom: 12px;"></i>
      <p>Chưa có User Stories được tạo. Hãy nhấn "Kích hoạt Nhóm AI Agent" ở bảng điều khiển bên trái.</p>
    </div>
  `;
  document.getElementById('tests-container').innerHTML = `
    <div style="text-align: center; padding: 40px; color: var(--text-secondary);">
      <i class="la la-clipboard-check" style="font-size: 48px; color: var(--text-muted); margin-bottom: 12px;"></i>
      <p>Chưa có Test Cases được tạo. Hãy nhấn "Kích hoạt Nhóm AI Agent" ở bảng điều khiển bên trái.</p>
    </div>
  `;
  
  // Clear steps
  resetSteps();
}

function resetSteps() {
  const steps = ['pm', 'dev', 'qa'];
  steps.forEach(step => {
    const el = document.getElementById(`step-${step}`);
    el.className = 'agent-step';
    document.getElementById(`status-${step}`).textContent = 'Chờ kích hoạt...';
  });
  
  if (executionInterval) {
    clearInterval(executionInterval);
    executionInterval = null;
  }
}

// --- TRIGGER AGENT SIMULATION FLOW ---
function initTrigger() {
  const btn = document.getElementById('btn-trigger-agents');
  btn.addEventListener('click', () => {
    runAgentOrchestrator();
  });
}

function runAgentOrchestrator() {
  clearBoard();
  
  const consoleEl = document.getElementById('terminal-console');
  consoleEl.innerHTML = '<div class="terminal-line system">[Hệ thống] Bắt đầu khởi chạy Multi-Agent Orchestrator...</div>';
  
  const idea = document.getElementById('project-idea-input').value;
  writeLog(`Ý tưởng đầu vào: "${idea}"`, 'info');
  
  // --- PHASE 1: PM AGENT ---
  setActiveStep('pm', 'Đang phân tích ý tưởng & sinh User Stories...');
  writeLog('[PM Agent] Đang phân tích cấu trúc thiết kế từ design.md...', 'info');
  
  setTimeout(() => {
    // Complete PM Agent
    setCompletedStep('pm', 'Hoàn thành! Tạo 2 stories.');
    writeLog('[PM Agent] Phân tích hoàn tất. Đã viết xong 2 User Stories.', 'system');
    renderUserStories();
    
    // --- PHASE 2: DEVELOPER AGENT ---
    setActiveStep('dev', 'Đang đọc stories & phân rã nhiệm vụ...');
    writeLog('[Developer Agent] Đang lập danh sách đầu việc phát triển (Code Tasks)...', 'info');
    
    setTimeout(() => {
      // Complete Dev Agent
      setCompletedStep('dev', 'Hoàn thành! Phân rã 4 tasks.');
      writeLog('[Developer Agent] Đã phân rã công việc thành công. Ghi nhận vào file task.md.', 'system');
      
      // Load tasks to Kanban board
      currentTasks = JSON.parse(JSON.stringify(mockData.tasks)); // Deep clone
      renderKanban();
      
      // --- PHASE 3: QA AGENT ---
      setActiveStep('qa', 'Đang viết kịch bản kiểm thử tự động...');
      writeLog('[QA Agent] Đang lập Test Cases cho từng nhiệm vụ của Developer...', 'info');
      
      setTimeout(() => {
        // Complete QA Agent
        setCompletedStep('qa', 'Hoàn thành! Tạo 2 test cases.');
        writeLog('[QA Agent] Viết kịch bản test hoàn tất.', 'system');
        renderTestCases();
        
        showToast('Hoàn thành toàn bộ quy trình phối hợp Multi-Agent!');
        writeLog('[Hệ thống] Quy trình SDLC hoàn tất. Bắt đầu mô phỏng thực thi dự án...', 'system');
        
        // Start simulation of Task execution (updating task.md state)
        startExecutionSimulation();
        
      }, 1500);
      
    }, 1500);
    
  }, 1500);
}

function setActiveStep(agent, text) {
  const el = document.getElementById(`step-${agent}`);
  el.className = 'agent-step active';
  document.getElementById(`status-${agent}`).textContent = text;
}

function setCompletedStep(agent, text) {
  const el = document.getElementById(`step-${agent}`);
  el.className = 'agent-step completed';
  document.getElementById(`status-${agent}`).textContent = text;
}

function writeLog(message, type = '') {
  const consoleEl = document.getElementById('terminal-console');
  const line = document.createElement('div');
  line.className = `terminal-line ${type}`;
  line.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
  consoleEl.appendChild(line);
  consoleEl.scrollTop = consoleEl.scrollHeight;
}

// --- RENDER WORKSPACE VIEWS ---
function renderUserStories() {
  const container = document.getElementById('stories-container');
  container.innerHTML = '';
  
  mockData.stories.forEach(story => {
    const card = document.createElement('div');
    card.className = 'story-card fade-in';
    
    let acList = '';
    story.ac.forEach((ac, idx) => {
      acList += `<li>${ac}</li>`;
    });
    
    card.innerHTML = `
      <div class="story-header">
        <span class="story-id">${story.id}</span>
        <span class="story-title">${story.title}</span>
      </div>
      <div class="story-desc">
        <strong>Mô tả:</strong><br>${story.desc}
      </div>
      <div class="story-ac">
        <strong>Tiêu chí chấp nhận (Acceptance Criteria):</strong>
        <ul style="margin-left: 20px; margin-top: 8px;">${acList}</ul>
      </div>
    `;
    
    container.appendChild(card);
  });
}

function renderTestCases() {
  const container = document.getElementById('tests-container');
  container.innerHTML = '';
  
  mockData.tests.forEach(test => {
    const card = document.createElement('div');
    card.className = 'test-card fade-in';
    
    let stepsList = '';
    test.steps.forEach((step, idx) => {
      stepsList += `<li>${step}</li>`;
    });
    
    card.innerHTML = `
      <div class="test-header">
        <span class="test-id">${test.id}</span>
        <span class="test-title">${test.title}</span>
      </div>
      <div class="test-steps">
        <strong>Các bước thực hiện:</strong>
        <ol style="margin-left: 20px; margin-top: 8px;">${stepsList}</ol>
      </div>
      <div class="test-expected">
        <strong>Kết quả kỳ vọng:</strong><br>${test.expected}
      </div>
    `;
    
    container.appendChild(card);
  });
}

function renderKanban() {
  const columns = {
    todo: document.getElementById('list-todo'),
    progress: document.getElementById('list-progress'),
    done: document.getElementById('list-done')
  };
  
  // Clear lists
  Object.keys(columns).forEach(key => {
    columns[key].innerHTML = '';
  });
  
  let counts = { todo: 0, progress: 0, done: 0 };
  
  currentTasks.forEach(task => {
    counts[task.status]++;
    
    const card = document.createElement('div');
    card.className = 'task-card fade-in';
    card.addEventListener('click', () => {
      moveTask(task.id);
    });
    
    card.innerHTML = `
      <div class="task-card-title">${task.title}</div>
      <div class="task-card-footer">
        <span class="task-badge">${task.storyId}</span>
        <span><i class="la la-user"></i> ${task.owner}</span>
      </div>
    `;
    
    columns[task.status].appendChild(card);
  });
  
  // Update badges counts
  document.getElementById('count-todo').textContent = counts.todo;
  document.getElementById('count-progress').textContent = counts.progress;
  document.getElementById('count-done').textContent = counts.done;
}

// Click to move task through Kanban columns manually
function moveTask(taskId) {
  const task = currentTasks.find(t => t.id === taskId);
  if (!task) return;
  
  let oldStatus = task.status;
  if (task.status === 'todo') {
    task.status = 'progress';
    writeLog(`[Nhiệm vụ] Đã cập nhật task.md: Thay đổi trạng thái '${task.title}' thành [/] (In Progress).`, 'info');
  } else if (task.status === 'progress') {
    task.status = 'done';
    writeLog(`[Nhiệm vụ] Đã cập nhật task.md: Thay đổi trạng thái '${task.title}' thành [x] (Done).`, 'system');
  } else {
    task.status = 'todo';
    writeLog(`[Nhiệm vụ] Đã cập nhật task.md: Reset trạng thái '${task.title}' thành [ ] (To Do).`, 'warn');
  }
  
  renderKanban();
  showToast(`Cập nhật trạng thái nhiệm vụ thành công!`);
}

// --- SIMULATED EXECUTION PIPELINE ---
function startExecutionSimulation() {
  if (executionInterval) clearInterval(executionInterval);
  
  let step = 0;
  executionInterval = setInterval(() => {
    // Step 0: Move Task 1 to In Progress
    if (step === 0) {
      const task = currentTasks.find(t => t.id === 'TASK-1');
      if (task) {
        task.status = 'progress';
        writeLog(`[Mô phỏng] Dev Agent bắt đầu code: '${task.title}' (Trạng thái: [/])`, 'info');
      }
    }
    // Step 1: Move Task 1 to Done, Task 2 to In Progress
    else if (step === 1) {
      const t1 = currentTasks.find(t => t.id === 'TASK-1');
      const t2 = currentTasks.find(t => t.id === 'TASK-2');
      if (t1) t1.status = 'done';
      if (t2) t2.status = 'progress';
      writeLog(`[Mô phỏng] Dev Agent hoàn thành: '${t1?.title}' (Trạng thái: [x])`, 'system');
      writeLog(`[Mô phỏng] Dev Agent bắt đầu code: '${t2?.title}' (Trạng thái: [/])`, 'info');
      
      // QA Agent automatically runs tests!
      writeLog(`[Mô phỏng] QA Agent chạy test case TC-01 cho TASK-1 -> Kết quả: ĐẠT (PASS)`, 'system');
    }
    // Step 2: Move Task 2 to Done, Task 3 to In Progress
    else if (step === 2) {
      const t2 = currentTasks.find(t => t.id === 'TASK-2');
      const t3 = currentTasks.find(t => t.id === 'TASK-3');
      if (t2) t2.status = 'done';
      if (t3) t3.status = 'progress';
      writeLog(`[Mô phỏng] Dev Agent hoàn thành: '${t2?.title}' (Trạng thái: [x])`, 'system');
      writeLog(`[Mô phỏng] Dev Agent bắt đầu tích hợp: '${t3?.title}' (Trạng thái: [/])`, 'info');
    }
    // Step 3: Move Task 3 to Done, Task 4 to In Progress
    else if (step === 3) {
      const t3 = currentTasks.find(t => t.id === 'TASK-3');
      const t4 = currentTasks.find(t => t.id === 'TASK-4');
      if (t3) t3.status = 'done';
      if (t4) t4.status = 'progress';
      writeLog(`[Mô phỏng] Dev Agent hoàn thành: '${t3?.title}' (Trạng thái: [x])`, 'system');
      writeLog(`[Mô phỏng] Dev Agent bắt đầu xây dựng: '${t4?.title}' (Trạng thái: [/])`, 'info');
      
      // QA Agent automatically runs tests!
      writeLog(`[Mô phỏng] QA Agent chạy test case TC-02 cho TASK-3 -> Kết quả: ĐẠT (PASS)`, 'system');
    }
    // Step 4: Move Task 4 to Done, All finished!
    else if (step === 4) {
      const t4 = currentTasks.find(t => t.id === 'TASK-4');
      if (t4) t4.status = 'done';
      writeLog(`[Mô phỏng] Dev Agent hoàn thành: '${t4?.title}' (Trạng thái: [x])`, 'system');
      writeLog(`[Mô phỏng] QA Agent đã kiểm thử toàn bộ hệ thống -> KẾT QUẢ CUỐI CÙNG: 100% PASS`, 'system');
      showToast('Chúc mừng! Dự án đã hoàn thành 100% công việc!');
      clearInterval(executionInterval);
    }
    
    renderKanban();
    step++;
  }, 4000);
}

// --- TOAST NOTIFICATION HELPERS ---
function showToast(message) {
  const toast = document.getElementById('toast-banner');
  const msgEl = document.getElementById('toast-message');
  
  msgEl.textContent = message;
  toast.classList.add('show');
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}
