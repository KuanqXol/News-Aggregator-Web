import React, { useState } from 'react';
import axios from 'axios';
import './chatGPT.scss'

const ChatGeminiMinimal = () => {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    const sendMessage = async () => {
        if (!input.trim() || loading) return;

        const userMessage = input.trim();
        setMessages(prev => [...prev, { role: "user", content: userMessage }]);
        setInput('');
        setLoading(true);

        try {
            const res = await axios.post(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.REACT_APP_GEMINI_API_KEY}`,
                {
                    contents: [
                        {
                            parts: [{
                                text: `
Bạn là trợ lý chatbot hỗ trợ người dùng sử dụng website đọc báo.
Thông tin hệ thống: Website Đọc Báo Trực Tuyến

1. Mục đích:
Trang web cho phép người dùng đọc và tương tác với các bài báo thuộc nhiều chuyên mục khác nhau.

2. Chức năng chính theo vai trò:

- Đăng ký tài khoản mới.
- Đăng nhập (ở thanh Nav trên cùng của web, nút đăng nhập ở đó)
- Xem danh sách bài viết theo chuyên mục.
- Đọc chi tiết bài viết.
- Tìm kiếm bài viết theo từ khóa.
- Thêm bài viết vào danh sách yêu thích.
- Đổi mật khẩu ở trang profile

- Người dùng không thể đăng bài trừ khi được Admin cấp quyền
- Có thể liên hệ Admin số "0398819950"



Hãy trả lời các câu hỏi tra cứu thông tin (VD như tra cứu tổng bí thư hiện tại, tình hình chiến tranh Nga - Ukraina, thông tin về các loại vũ khí, tên lửa,... xuất hiện trên bài báo), hoặc câu hỏi nhờ hướng dẫn thao tác.
Trang web đăng tất cả thể loại: Thế giới, chính trị, thể thao, giải trí,....
Còn những câu hỏi khác có thể từ chối bằng cách:
"Xin lỗi, tôi không thể trả lời câu hỏi của bạn"

Câu hỏi: ${userMessage}
                                `
                            }]
                        }
                    ]
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                    }
                }
            );

            const botReply = res.data.candidates?.[0]?.content?.parts?.[0]?.text || '[Không có phản hồi]';
            setMessages(prev => [...prev, { role: "assistant", content: botReply }]);
        } catch (err) {
            console.error('Gemini API error:', err);
            alert('Lỗi khi gọi Gemini API. Kiểm tra API key hoặc quota.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="chat-widget">
            {!open ? (
                <button className="chat-open-button" onClick={() => setOpen(true)}>💬</button>
            ) : (
                <div className="chat-box">
                    <button className="chat-close-button" onClick={() => setOpen(false)}>✖</button>
                    <div className="chat-messages">
                        {messages.map((m, i) => (
                            <div
                                key={i}
                                className={`chat-message ${m.role === 'user' ? 'user' : 'assistant'}`}
                            >
                                <strong>{m.role === 'user' ? 'Bạn' : 'Bot'}:</strong> {m.content}
                            </div>
                        ))}
                        {loading && <div className="chat-message assistant"><em>Bot đang trả lời...</em></div>}
                    </div>
                    <div className="chat-input-area">
                        <input
                            className="chat-input"
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                            placeholder="Nhập câu hỏi..."
                        />
                        <button
                            className="chat-send-button"
                            onClick={sendMessage}
                            disabled={loading}
                        >
                            Gửi
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChatGeminiMinimal;
