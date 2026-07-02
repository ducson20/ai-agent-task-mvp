# VNPT Multi-Agent Task Board MVP (Hackathon LAB)

Đây là bộ khung dự án (boilerplate) phục vụ thực hành bài LAB **"Todo List/team task MVP"** kết hợp tích hợp tính năng **"Tóm tắt yêu cầu thành User Story"** và **"Sinh Test Case tự động"** cho kỳ thi Hackathon / Đào tạo phát triển dự án bằng AI.

Dự án này trình bày cách thiết lập và vận hành một hệ thống **Multi-Agent** giả lập vòng đời phát triển phần mềm (SDLC) tinh gọn.

---

## 📁 Cấu trúc Thư mục Dự án

*   [design.md](file:///C:/Users/sonld/source/repos/ai-agent-task-mvp/design.md): Tài liệu định nghĩa vai trò (Role), nhiệm vụ (Task) và hệ thống Prompt mẫu của 3 AI Agent (PM, Developer, QA).
*   [task.md](file:///C:/Users/sonld/source/repos/ai-agent-task-mvp/task.md): Bảng lưu trữ và theo dõi các đầu việc (Todo List) được sinh và cập nhật trạng thái bởi các Agent (`[ ]` -> `[/]` -> `[x]`).
*   [agent_orchestrator.py](file:///C:/Users/sonld/source/repos/ai-agent-task-mvp/agent_orchestrator.py): Kịch bản Python thực thi phối hợp Multi-Agent:
    *   **AI PM Agent**: Nhận ý tưởng -> sinh ra User Stories.
    *   **AI Developer Agent**: Đọc User Stories -> phân rã thành Code Tasks trong `task.md`.
    *   **AI QA Agent**: Đọc Code Tasks -> sinh Test Cases trong `test_cases.md`.
    *   *Lưu ý*: Script hỗ trợ kết nối API OpenAI thật (nếu có cấu hình `OPENAI_API_KEY`) hoặc tự động chuyển sang chế độ giả lập (Mock) thông minh để học viên luôn chạy thử thành công cục bộ.
*   [index.html](file:///C:/Users/sonld/source/repos/ai-agent-task-mvp/index.html): Giao diện Web Dashboard hiển thị quy trình và bảng công việc Kanban thời gian thực của nhóm AI Agent.
*   [index.css](file:///C:/Users/sonld/source/repos/ai-agent-task-mvp/index.css): Định nghĩa hệ thống style giao diện hiện đại phong cách Glassmorphism và tối ưu responsive.
*   [app.js](file:///C:/Users/sonld/source/repos/ai-agent-task-mvp/app.js): Xử lý toàn bộ logic tương tác phía Client, giả lập bước chạy của các Agent và tự động di chuyển thẻ công việc để minh họa tiến độ thời gian thực.

---

## 🚀 Hướng dẫn Chạy Thử nghiệm

### 1. Trải nghiệm Giao diện Web (Dashboard)
Bạn có thể mở giao diện Web Dashboard tương tác trực quan ngay trên trình duyệt bằng cách:
*   Mở terminal tại thư mục này và khởi chạy HTTP Server:
    ```bash
    npx -y http-server -p 8081 ./
    ```
*   Truy cập địa chỉ: `http://localhost:8081` trên trình duyệt.
*   Bấm nút **"Kích hoạt Nhóm AI Agent"** để xem các Agent phối hợp tạo và thực thi task trên bảng Kanban theo thời gian thực.

### 2. Thực hành Chạy Kịch bản Python (CLI)
Để thực hành lập trình và kiểm thử logic phối hợp Agent bằng Python:
*   Đảm bảo máy đã cài đặt Python. Mở terminal và chạy lệnh:
    ```bash
    python agent_orchestrator.py
    ```
*   Sau khi chạy xong, hãy kiểm tra hai file mới được cập nhật/tạo ra trong thư mục là:
    *   [task.md](file:///C:/Users/sonld/source/repos/ai-agent-task-mvp/task.md): Chứa các code tasks mới được ghi đè bởi Dev Agent.
    *   `test_cases.md`: Chứa kịch bản test case được viết tự động bởi QA Agent.
