import { useNavigate } from "react-router-dom";

export interface CitationItem {
  id: string;
  title: string;
  tag: string;
  route: string;
}

export interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  citations?: CitationItem[];
  onSelectCitation?: (citation: CitationItem) => void;
}

export default function ChatMessage({
  role,
  content,
  citations,
  onSelectCitation,
}: ChatMessageProps) {
  const navigate = useNavigate();
  const isUser = role === "user";

  const handleCitationClick = (citation: CitationItem) => {
    if (onSelectCitation) {
      onSelectCitation(citation);
      return;
    }
    navigate(citation.route);
  };

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="mr-2 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs">
          🤖
        </div>
      )}

      <div
        className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-5 whitespace-pre-wrap ${
          isUser
            ? "rounded-br-md bg-blue-600 text-white"
            : "rounded-bl-md border border-slate-200 bg-white text-slate-700 shadow-2xs"
        }`}
      >
        <div>{content}</div>

        {!isUser && citations && citations.length > 0 && (
          <div className="mt-2.5 border-t border-slate-100 pt-2">
            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Nguồn tham khảo (RAG)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {citations.map((cit) => (
                <button
                  key={cit.id}
                  type="button"
                  onClick={() => handleCitationClick(cit)}
                  className="inline-flex items-center gap-1 rounded-lg border border-blue-200/80 bg-blue-50/80 px-2 py-1 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-600 hover:text-white"
                  title={`Mở trang tham khảo: ${cit.title}`}
                >
                  <span>📄</span>
                  <span>{cit.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}