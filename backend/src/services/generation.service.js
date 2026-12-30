const axios = require("axios");

const OLLAMA_URL = "http://127.0.0.1:11434";
const LLM_MODEL = "qwen2:1.5b";

const generateAnswerStream = async (question, context, res) => {
  if (!question || !question.trim()) {
    throw new Error("Câu hỏi không được để trống");
  }

  if (!context || !context.trim()) {
    res.write("Xin lỗi, tôi chưa tìm thấy thông tin phù hợp trong dữ liệu tuyển sinh.");
    res.end();
    return;
  }

  const prompt = `Bạn là trợ lý tuyển sinh đại học. Hãy trả lời câu hỏi dựa CHỈ vào CONTEXT bằng tiếng Việt, ngắn gọn, lịch sự và tự nhiên. Tuyệt đối không bịa đặt thông tin.

CONTEXT:
${context}

CÂU HỎI:
${question}

TRẢ LỜI:`;

  try {
    // Gọi Ollama với stream: true
    const response = await axios.post(
      `${OLLAMA_URL}/api/generate`,
      {
        model: LLM_MODEL,
        prompt,
        stream: true, // <--- BẬT STREAM TỪ OLLAMA
        options: {
          temperature: 0.1,
          num_predict: 256,
        },
      },
      { responseType: "stream" } // Nhận dữ liệu dạng luồng từ axios
    );

    // Lắng nghe từng cục dữ liệu (chunk) trả về từ Ollama và đẩy thẳng về cho Frontend
    response.data.on("data", (chunk) => {
      try {
        const lines = chunk.toString().split("\n").filter(Boolean);
        for (const line of lines) {
          const parsed = JSON.parse(line);
          if (parsed.response) {
            // Gửi từng từ/ký tự về client qua Server-Sent Events (SSE) hoặc res.write
            res.write(parsed.response);
          }
        }
      } catch (e) {
        // Bỏ qua lỗi parse JSON nhỏ lẻ giữa chừng
      }
    });

    response.data.on("end", () => {
      res.end(); // Kết thúc luồng khi AI viết xong
    });

  } catch (error) {
    console.error("Generation stream error:", error.message);
    res.write("Không thể tạo câu trả lời từ Ollama.");
    res.end();
  }
};

module.exports = {
  generateAnswerStream,
};