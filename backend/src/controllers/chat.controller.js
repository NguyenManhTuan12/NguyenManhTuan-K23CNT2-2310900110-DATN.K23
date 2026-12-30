const mongoose = require("mongoose");
const axios = require("axios");

const Conversation = require("../models/conversation.model");
const Message = require("../models/message.model");

const {
  retrieveRelevantChunks,
} = require("../services/retrieval.service");
const {
  detectQuestionIntent,
} = require("../services/questionIntent.service");

const OLLAMA_URL = "http://127.0.0.1:11434";
const LLM_MODEL = "qwen2:1.5b";

function isCurriculumQuestion(text) {
  const lower = String(text || "").toLowerCase();
  return (
    lower.includes("môn học") ||
    lower.includes("chương trình đào tạo") ||
    lower.includes("học những gì") ||
    lower.includes("học phần") ||
    lower.includes("tín chỉ")
  );
}

function extractChunkCitations(chunks) {
  if (!Array.isArray(chunks) || chunks.length === 0) return [];
  const seen = new Set();
  const items = [];

  for (const chunk of chunks) {
    const rawTitle =
      chunk?.fileName ||
      chunk?.source ||
      chunk?.metadata?.fileName ||
      chunk?.metadata?.source ||
      chunk?.title ||
      "";
    const title = String(rawTitle).trim();
    if (!title || seen.has(title)) continue;
    seen.add(title);
    items.push({
      title,
      tag: "Nguồn RAG (MongoDB)",
      route: "/admissions",
    });
  }

  return items.slice(0, 3);
}

function createLineDeduplicator() {
  let buffer = "";
  const seenNormalizedLines = new Set();
  let consecutiveSkipped = 0;
  let stoppedEarly = false;

  const normalizeLine = (line) =>
    line
      .replace(/^\s*\d+[.)]\s*/g, "")
      .replace(/^[\s\-*•]+/g, "")
      .trim()
      .toLowerCase();

  const processLine = (rawLine) => {
    const trimmed = rawLine.trim();
    if (!trimmed) return "\n";

    const norm = normalizeLine(trimmed);
    if (norm.length >= 6 && seenNormalizedLines.has(norm)) {
      consecutiveSkipped += 1;
      if (consecutiveSkipped >= 3) {
        stoppedEarly = true;
      }
      return "";
    }

    if (norm.length >= 6) {
      seenNormalizedLines.add(norm);
    }
    consecutiveSkipped = 0;
    return `${rawLine}\n`;
  };

  return {
    push(token) {
      if (stoppedEarly || !token) return "";
      buffer += token;
      let out = "";
      let newlineIdx = buffer.indexOf("\n");

      while (newlineIdx !== -1 && !stoppedEarly) {
        const line = buffer.slice(0, newlineIdx);
        buffer = buffer.slice(newlineIdx + 1);
        out += processLine(line);
        newlineIdx = buffer.indexOf("\n");
      }

      return out;
    },
    flush() {
      if (stoppedEarly) {
        buffer = "";
        return "";
      }
      const remaining = buffer;
      buffer = "";
      if (!remaining.trim()) return "";
      return processLine(remaining).replace(/\n$/, "");
    },
    isStoppedEarly() {
      return stoppedEarly;
    },
  };
}

const chat = async (req, res, next) => {
  try {
    const { conversationId, content } = req.body;

    // =========================
    // 1. Validate content
    // =========================
    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Nội dung tin nhắn không được để trống",
      });
    }

    // =========================
    // 2. Tìm hoặc tạo conversation
    // =========================
    let conversation;

    if (conversationId) {
      if (!mongoose.Types.ObjectId.isValid(conversationId)) {
        return res.status(400).json({
          success: false,
          message: "conversationId không hợp lệ",
        });
      }

      if (!req.user) {
        conversation = await Conversation.findOne({
          _id: conversationId,
          userId: null,
        });
      } else {
        conversation = await Conversation.findOne({
          _id: conversationId,
          userId: req.user.sub,
        });
      }

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy cuộc trò chuyện",
        });
      }
    }

    if (!conversation) {
      conversation = await Conversation.create({
        userId: req.user ? req.user.sub : null,
        title: content.trim().slice(0, 50),
      });
    }

    // =========================
    // 3. Lưu user message
    // =========================
    await Message.create({
      conversationId: conversation._id,
      role: "user",
      content: content.trim(),
    });

    console.log("Đang retrieval...");

    const retrievalQuery = content.trim();
    const intent = detectQuestionIntent(retrievalQuery);

    const relevantChunks = await retrieveRelevantChunks(
      retrievalQuery,
      2,
      intent
    );

    console.log(`Tìm thấy ${relevantChunks.length} knowledge chunks`);

    // =========================
    // 4. Tạo context & prompt
    // =========================
    const context = relevantChunks
      .map((chunk, index) => `[Thông tin ${index + 1}]\n${chunk.content}`)
      .join("\n\n");

    const curriculumHint = isCurriculumQuestion(retrievalQuery)
      ? "\n- Khi hỏi về môn học hoặc chương trình đào tạo, chỉ liệt kê các môn học/học phần của ngành (không lặp lại từng mục, không lấy môn thi tổ hợp xét tuyển nếu không được hỏi)."
      : "";

    let prompt;
    if (!context) {
      prompt = `Bạn là trợ lý tuyển sinh Đại học Nguyễn Trãi. Hãy trả lời câu hỏi dựa CHỈ vào CONTEXT bằng tiếng Việt, ngắn gọn, rõ ý, không lặp dòng. Tuyệt đối không bịa đặt thông tin.

CONTEXT:
(Không tìm thấy thông tin phù hợp)

CÂU HỎI:
${retrievalQuery}

TRẢ LỜI: Xin lỗi, tôi chưa tìm thấy thông tin phù hợp trong dữ liệu tuyển sinh.`;
    } else {
      prompt = `Bạn là trợ lý tuyển sinh Đại học Nguyễn Trãi. Hãy trả lời câu hỏi dựa CHỈ vào CONTEXT bằng tiếng Việt, ngắn gọn, rõ ý và tự nhiên. Tuyệt đối không bịa đặt thông tin.
Quy tắc trình bày:
- Không lặp lại cùng một dòng hoặc cùng một ý nhiều lần.${curriculumHint}

CONTEXT:
${context}

CÂU HỎI:
${retrievalQuery}

TRẢ LỜI:`;
    }

    // =========================
    // 5. Cấu hình Header trả về Stream
    // =========================
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");
    res.setHeader("X-Conversation-Id", String(conversation._id));

    const chunkCitations = extractChunkCitations(relevantChunks);
    if (chunkCitations.length > 0) {
      res.setHeader("X-Citations", encodeURIComponent(JSON.stringify(chunkCitations)));
    }

    let fullAssistantContent = "";

    if (!context) {
      fullAssistantContent =
        "Xin lỗi, tôi chưa tìm thấy thông tin phù hợp trong dữ liệu tuyển sinh.";
      res.write(fullAssistantContent);
      res.end();
    } else {
      console.log("Đang generation stream...");

      const ollamaResponse = await axios.post(
        `${OLLAMA_URL}/api/generate`,
        {
          model: LLM_MODEL,
          prompt,
          stream: true,
          options: {
            temperature: 0.1,
            num_predict: 220,
            repeat_penalty: 1.18,
            repeat_last_n: 64,
          },
        },
        { responseType: "stream" }
      );

      const deduplicator = createLineDeduplicator();

      await new Promise((resolve, reject) => {
        const emitSafeText = (safeText) => {
          if (!safeText) return;
          fullAssistantContent += safeText;
          res.write(safeText);
        };

        ollamaResponse.data.on("data", (chunk) => {
          if (deduplicator.isStoppedEarly()) return;
          try {
            const lines = chunk.toString().split("\n").filter(Boolean);
            for (const line of lines) {
              const parsed = JSON.parse(line);
              if (parsed.response) {
                const cleanPiece = deduplicator.push(parsed.response);
                emitSafeText(cleanPiece);
                if (deduplicator.isStoppedEarly()) {
                  ollamaResponse.data.destroy();
                  res.end();
                  resolve();
                  return;
                }
              }
            }
          } catch (e) {
            // Bỏ qua lỗi parse JSON trung gian
          }
        });

        ollamaResponse.data.on("end", () => {
          if (!res.writableEnded) {
            emitSafeText(deduplicator.flush());
            res.end();
          }
          resolve();
        });

        ollamaResponse.data.on("error", (err) => {
          if (deduplicator.isStoppedEarly()) {
            if (!res.writableEnded) res.end();
            resolve();
            return;
          }
          reject(err);
        });
      });
    }

    console.log("Generation hoàn tất.");

    // =========================
    // 6. Lưu assistant message vào DB sau khi stream xong
    // =========================
    if (fullAssistantContent.trim()) {
      await Message.create({
        conversationId: conversation._id,
        role: "assistant",
        content: fullAssistantContent.trim(),
      });

      conversation.updatedAt = new Date();
      await conversation.save();
    }
  } catch (error) {
    console.error("Chat error:", error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: "Lỗi server khi xử lý chat.",
      });
    } else if (!res.writableEnded) {
      res.end();
    }
  }
};

module.exports = {
  chat,
};