# -*- coding: utf-8 -*-
"""
VNPT Multi-Agent Project Orchestrator (agent_orchestrator.py)
-----------------------------------------------------------
Kịch bản Python thực hành mô hình Multi-Agent tự động hóa vòng đời phát triển phần mềm (SDLC):
1. PM Agent: Nhận ý tưởng -> Sinh User Stories
2. Developer Agent: Nhận User Stories -> Phân rã thành Code Tasks (Cập nhật vào task.md)
3. QA Agent: Nhận Code Tasks -> Sinh bộ kịch bản kiểm thử (Test Cases)
"""

import os
import re

# Giả lập phản hồi của AI nếu không có API Key để học viên luôn chạy thử thành công
MOCK_RESPONSES = {
    "pm": """### DANH SÁCH USER STORIES (Được tạo bởi PM Agent)

#### [US-01] Quản lý Danh sách Công việc (Todo List)
*   **Mô tả**: Là một thành viên dự án, tôi muốn tạo và cập nhật các công việc hàng ngày của mình, để cả team nắm được tiến độ dự án.
*   **Tiêu chí chấp nhận (Acceptance Criteria)**:
    1. Cho phép thêm mới công việc với tên và mô tả.
    2. Cho phép cập nhật trạng thái công việc: Chưa làm -> Đang làm -> Hoàn thành.

#### [US-02] Tích hợp Đăng nhập Tập trung VNPT ID
*   **Mô tả**: Là một kiểm toán viên/nhân viên VNPT, tôi muốn đăng nhập bằng VNPT ID (SSO), để bảo mật thông tin và đồng bộ tài khoản.
*   **Tiêu chí chấp nhận**:
    1. Đăng nhập thành công chuyển hướng về Dashboard dự án.
    2. Token bảo mật phải được xác thực qua cơ chế PKCE.""",

    "dev": """- [ ] [US-01] Thiết kế lược đồ cơ sở dữ liệu lưu trữ Task (PostgreSQL)
- [ ] [US-01] Viết API endpoint CRUD cho danh sách Task (FastAPI)
- [ ] [US-02] Cấu hình tích hợp Client OAuth2 OIDC cho VNPT ID SSO
- [ ] [US-02] Phát triển giao diện đăng nhập và callback trên Frontend""",

    "qa": """### BỘ KỊCH BẢN KIỂM THỬ (Được tạo bởi QA Agent)

#### TC-01: Kiểm thử Thêm mới công việc (US-01)
*   **Các bước thực hiện**:
    1. Truy cập màn hình Dashboard.
    2. Click nút "Thêm mới", nhập tên task và bấm lưu.
*   **Kết quả kỳ vọng**: Task mới xuất hiện trong danh sách với trạng thái mặc định "Chưa làm" (Pending).

#### TC-02: Kiểm thử Đăng nhập qua VNPT ID (US-02)
*   **Các bước thực hiện**:
    1. Click nút "Đăng nhập VNPT ID".
    2. Nhập tài khoản hợp lệ trên cổng đăng nhập tập trung.
*   **Kết quả kỳ vọng**: Đăng nhập thành công và chuyển hướng về trang chủ hiển thị đúng email người dùng."""
}

class Agent:
    def __init__(self, role, prompt_instructions):
        self.role = role
        self.instructions = prompt_instructions
        
    def execute(self, input_context):
        print(f"\n[+] AI {self.role} Agent đang xử lý...")
        
        # Nếu có OpenAI API / Claude API cấu hình trên hệ thống
        api_key = os.environ.get("OPENAI_API_KEY")
        if api_key:
            try:
                # Code kết nối thật với OpenAI (dành cho thực hành thật)
                from openai import OpenAI
                client = OpenAI(api_key=api_key)
                response = client.chat.completions.create(
                    model="gpt-4-turbo",
                    messages=[
                        {"role": "system", "content": self.instructions},
                        {"role": "user", "content": input_context}
                    ]
                )
                return response.choices[0].message.content
            except Exception as e:
                print(f"[!] Lỗi kết nối API: {e}. Chuyển sang chế độ giả lập.")
        
        # Chế độ giả lập phục vụ LAB tập huấn nhanh
        return MOCK_RESPONSES.get(self.role.lower(), "Không có phản hồi.")

def main():
    print("=" * 60)
    print("KHỞI CHẠY HỆ THỐNG MULTI-AGENT THỰC HÀNH LAB HACKATHON")
    print("=" * 60)
    
    # 1. Đọc hướng dẫn thiết kế các Agent từ design.md
    print("[1/4] Đang nạp cấu hình Agent từ design.md...")
    design_path = "design.md"
    if not os.path.exists(design_path):
        print("[!] Không tìm thấy tệp design.md. Vui lòng kiểm tra lại.")
        return
        
    with open(design_path, "r", encoding="utf-8") as f:
        design_content = f.read()
    
    # Khởi tạo các Agent với hướng dẫn tương ứng
    pm_instructions = "Bạn là AI PM Agent. " + design_content
    dev_instructions = "Bạn là AI Developer Agent. " + design_content
    qa_instructions = "Bạn là AI QA Agent. " + design_content
    
    pm_agent = Agent("PM", pm_instructions)
    dev_agent = Agent("Dev", dev_instructions)
    qa_agent = Agent("QA", qa_instructions)
    
    # 2. Nhận yêu cầu dự án đầu vào
    project_idea = "Xây dựng ứng dụng Todo List nội bộ cho VNPT tích hợp đăng nhập VNPT ID SSO."
    print(f"\n[*] Ý tưởng dự án đầu vào: '{project_idea}'")
    
    # --- BƯỚC 1: PM AGENT ---
    user_stories = pm_agent.execute(project_idea)
    print("\n--- KẾT QUẢ CỦA PM AGENT ---")
    print(user_stories)
    
    # --- BƯỚC 2: DEV AGENT ---
    dev_tasks = dev_agent.execute(user_stories)
    print("\n--- KẾT QUẢ CỦA DEV AGENT ---")
    print(dev_tasks)
    
    # Cập nhật danh sách công việc vào file task.md
    print("\n[3/4] Cập nhật các đầu việc vào tệp task.md...")
    task_file = "task.md"
    with open(task_file, "w", encoding="utf-8") as f:
        f.write("# Bảng Theo dõi Nhiệm vụ Dự án (task.md) - CẬP NHẬT TỪ DEV AGENT\n\n")
        f.write("## 📋 DANH SÁCH NHIỆM VỤ CẦN THỰC THI\n\n")
        f.write(dev_tasks)
        f.write("\n\n---\n*Cập nhật tự động bởi Multi-Agent Orchestrator.*\n")
    print(f"[+] Đã ghi các task thành công vào file '{task_file}'.")
    
    # --- BƯỚC 3: QA AGENT ---
    test_cases = qa_agent.execute(dev_tasks)
    print("\n--- KẾT QUẢ CỦA QA AGENT ---")
    print(test_cases)
    
    # Ghi tài liệu Test cases ra file test_cases.md
    test_file = "test_cases.md"
    with open(test_file, "w", encoding="utf-8") as f:
        f.write(test_cases)
    print(f"\n[4/4] Đã xuất bộ kịch bản kiểm thử ra file '{test_file}'.")
    print("\n" + "=" * 60)
    print("HOÀN THÀNH QUY TRÌNH PHỐI HỢP MULTI-AGENT LAB!")
    print("=" * 60)

if __name__ == "__main__":
    main()
