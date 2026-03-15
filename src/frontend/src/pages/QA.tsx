import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  ChevronDown,
  ChevronUp,
  HeartHandshake,
  Loader2,
  MessageCircle,
  Send,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { AnonQuestion } from "../backend.d";
import {
  useAllQuestions,
  useAnswerQuestion,
  useAnsweredQuestions,
  useSubmitQuestion,
} from "../hooks/useQueries";

interface QAProps {
  isAdmin: boolean;
}

function QuestionItem({
  q,
  isAdmin,
  index,
}: { q: AnonQuestion; isAdmin: boolean; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const [answerText, setAnswerText] = useState("");
  const answerMutation = useAnswerQuestion();

  const handleAnswer = async () => {
    if (!answerText.trim()) return;
    try {
      await answerMutation.mutateAsync({ id: q.id, answer: answerText });
      toast.success("Answer submitted!");
      setAnswerText("");
    } catch {
      toast.error("Failed to submit answer.");
    }
  };

  return (
    <motion.div
      data-ocid={`qa.item.${index}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className="rounded-2xl shadow-card border-border/50">
        <CardContent className="p-4">
          <button
            type="button"
            className="w-full text-left flex items-start justify-between gap-3"
            onClick={() => setExpanded(!expanded)}
          >
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Badge
                  className={`text-[10px] font-semibold border-0 ${
                    q.isAnswered
                      ? "bg-[oklch(0.88_0.12_155)] text-[oklch(0.28_0.12_155)]"
                      : "bg-[oklch(0.88_0.14_68)] text-[oklch(0.28_0.12_55)]"
                  }`}
                >
                  {q.isAnswered ? "Answered" : "Pending"}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {new Date(
                    Number(q.createdAt) / 1_000_000,
                  ).toLocaleDateString()}
                </span>
              </div>
              <p className="text-sm font-semibold text-foreground leading-snug">
                {q.questionText}
              </p>
            </div>
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
            )}
          </button>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="mt-3 pt-3 border-t border-border/40">
                  {q.isAnswered && q.answer ? (
                    <div className="bg-[oklch(0.95_0.04_155)] rounded-xl p-3">
                      <p className="text-xs font-semibold text-[oklch(0.35_0.12_155)] mb-1">
                        Peer Educator Response
                      </p>
                      <p className="text-sm text-foreground leading-relaxed">
                        {q.answer}
                      </p>
                    </div>
                  ) : isAdmin ? (
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground font-medium">
                        Your response:
                      </p>
                      <Input
                        data-ocid="qa.input"
                        value={answerText}
                        onChange={(e) => setAnswerText(e.target.value)}
                        placeholder="Type your answer..."
                        onKeyDown={(e) => e.key === "Enter" && handleAnswer()}
                      />
                      <Button
                        size="sm"
                        className="w-full"
                        onClick={handleAnswer}
                        disabled={
                          answerMutation.isPending || !answerText.trim()
                        }
                        data-ocid="qa.submit_button"
                      >
                        {answerMutation.isPending ? (
                          <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
                        ) : null}
                        Submit Answer
                      </Button>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">
                      Awaiting response from peer educator...
                    </p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ── Counseling Chat ──────────────────────────────────────────────────────────

function CounselingChat({ isAdmin }: { isAdmin: boolean }) {
  const [message, setMessage] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const submitMutation = useSubmitQuestion();
  const answerMutation = useAnswerQuestion();
  const [answerDraft, setAnswerDraft] = useState<Record<string, string>>({});

  // Use all questions for admin, answered + pending for regular users
  const { data: allQuestions, isLoading: loadingAll } = useAllQuestions();
  const { data: answeredQuestions, isLoading: loadingAnswered } =
    useAnsweredQuestions();

  const isLoading = isAdmin ? loadingAll : loadingAnswered;
  // For chat: show all questions as messages ordered oldest first
  const messages = isAdmin
    ? [...(allQuestions ?? [])].reverse()
    : [...(answeredQuestions ?? [])].reverse();

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll to bottom when messages update
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    try {
      await submitMutation.mutateAsync(message);
      setMessage("");
      toast.success("Message sent anonymously!");
    } catch {
      toast.error("Failed to send message.");
    }
  };

  const handleReply = async (id: bigint) => {
    const key = id.toString();
    const text = answerDraft[key]?.trim();
    if (!text) return;
    try {
      await answerMutation.mutateAsync({ id, answer: text });
      setAnswerDraft((prev) => ({ ...prev, [key]: "" }));
      toast.success("Reply sent!");
    } catch {
      toast.error("Failed to send reply.");
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-280px)] min-h-[320px]">
      {/* Chat header */}
      <div className="px-4 py-3 bg-[oklch(0.96_0.04_270/0.6)] rounded-2xl mx-4 mb-3 flex items-center gap-3 border border-[oklch(0.80_0.08_270/0.3)]">
        <div className="w-9 h-9 rounded-full bg-[oklch(0.70_0.18_270/0.2)] flex items-center justify-center shrink-0">
          <HeartHandshake className="w-5 h-5 text-[oklch(0.45_0.18_270)]" />
        </div>
        <div>
          <p className="text-sm font-bold text-foreground">
            Anonymous Counseling
          </p>
          <p className="text-xs text-muted-foreground">
            Your identity is always kept private
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 space-y-3 pb-2">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14 w-4/5 rounded-2xl" />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div
            data-ocid="chat.empty_state"
            className="flex flex-col items-center justify-center h-full py-10 text-center"
          >
            <MessageCircle className="w-12 h-12 text-muted-foreground/40 mb-3" />
            <p className="font-display font-bold text-foreground text-sm">
              Start a conversation
            </p>
            <p className="text-muted-foreground text-xs mt-1">
              Send a message below — no one knows who you are.
            </p>
          </div>
        ) : (
          messages.map((q, idx) => (
            <motion.div
              key={q.id.toString()}
              data-ocid={`chat.item.${idx + 1}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2"
            >
              {/* User message bubble (right) */}
              <div className="flex justify-end">
                <div className="max-w-[75%] bg-primary text-primary-foreground rounded-2xl rounded-tr-sm px-3 py-2">
                  <p className="text-sm leading-relaxed">{q.questionText}</p>
                  <p className="text-[10px] opacity-70 mt-1 text-right">
                    {new Date(
                      Number(q.createdAt) / 1_000_000,
                    ).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>

              {/* Counselor reply bubble (left) */}
              {q.isAnswered && q.answer ? (
                <div className="flex justify-start">
                  <div className="max-w-[75%] bg-[oklch(0.94_0.04_270/0.6)] border border-[oklch(0.80_0.08_270/0.3)] rounded-2xl rounded-tl-sm px-3 py-2">
                    <p className="text-[10px] font-semibold text-[oklch(0.45_0.18_270)] mb-1">
                      Peer Counselor
                    </p>
                    <p className="text-sm text-foreground leading-relaxed">
                      {q.answer}
                    </p>
                  </div>
                </div>
              ) : isAdmin ? (
                <div className="flex justify-start">
                  <div className="max-w-[90%] w-full">
                    <div className="flex gap-2">
                      <Input
                        data-ocid="chat.input"
                        value={answerDraft[q.id.toString()] ?? ""}
                        onChange={(e) =>
                          setAnswerDraft((prev) => ({
                            ...prev,
                            [q.id.toString()]: e.target.value,
                          }))
                        }
                        placeholder="Reply as counselor..."
                        className="text-sm h-8"
                        onKeyDown={(e) =>
                          e.key === "Enter" && handleReply(q.id)
                        }
                      />
                      <Button
                        size="sm"
                        className="h-8 px-3 shrink-0"
                        onClick={() => handleReply(q.id)}
                        disabled={
                          answerMutation.isPending ||
                          !answerDraft[q.id.toString()]?.trim()
                        }
                        data-ocid="chat.submit_button"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex justify-start">
                  <div className="bg-muted rounded-2xl rounded-tl-sm px-3 py-2">
                    <p className="text-xs text-muted-foreground italic">
                      Counselor is typing a response...
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Message input */}
      <div className="px-4 pt-3 pb-1 border-t border-border/40">
        <form onSubmit={handleSend} className="flex gap-2">
          <Textarea
            data-ocid="chat.textarea"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message anonymously..."
            rows={2}
            className="resize-none text-sm flex-1"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend(e);
              }
            }}
          />
          <Button
            type="submit"
            size="icon"
            className="h-auto w-12 shrink-0 self-end mb-0.5"
            disabled={submitMutation.isPending || !message.trim()}
            data-ocid="chat.primary_button"
          >
            {submitMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}

// ── Main QA Page ─────────────────────────────────────────────────────────────

export function QA({ isAdmin }: QAProps) {
  const [activeTab, setActiveTab] = useState<"qa" | "chat">("qa");
  const [question, setQuestion] = useState("");
  const submitMutation = useSubmitQuestion();

  const { data: answeredQuestions, isLoading: isLoadingAnswered } =
    useAnsweredQuestions();
  const { data: allQuestions, isLoading: isLoadingAll } = useAllQuestions();

  const isLoading = isAdmin ? isLoadingAll : isLoadingAnswered;
  const questions = isAdmin ? (allQuestions ?? []) : (answeredQuestions ?? []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    try {
      await submitMutation.mutateAsync(question);
      toast.success("Question submitted anonymously!");
      setQuestion("");
    } catch {
      toast.error("Failed to submit question.");
    }
  };

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="px-4 pt-5 pb-3">
        <h1 className="font-display text-xl font-bold text-foreground">
          Support & Q&A
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Your identity stays private — always.
        </p>
      </div>

      {/* Tabs */}
      <div className="px-4 mb-4 flex gap-2">
        <button
          type="button"
          data-ocid="qa.tab"
          onClick={() => setActiveTab("qa")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
            activeTab === "qa"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "bg-muted text-muted-foreground hover:bg-muted/70"
          }`}
        >
          <MessageCircle className="w-3.5 h-3.5" />
          Anonymous Q&A
        </button>
        <button
          type="button"
          data-ocid="chat.tab"
          onClick={() => setActiveTab("chat")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
            activeTab === "chat"
              ? "bg-[oklch(0.55_0.18_270)] text-white shadow-sm"
              : "bg-muted text-muted-foreground hover:bg-muted/70"
          }`}
        >
          <HeartHandshake className="w-3.5 h-3.5" />
          Counseling Chat
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "qa" ? (
          <motion.div
            key="qa"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.18 }}
          >
            {/* Submit form */}
            <div className="px-4 mb-5">
              <div className="bg-[oklch(0.88_0.14_68/0.3)] rounded-2xl p-4 border border-[oklch(0.72_0.18_68/0.2)]">
                <p className="text-xs font-semibold text-[oklch(0.40_0.12_55)] mb-2 uppercase tracking-wide">
                  Ask anonymously
                </p>
                <form onSubmit={handleSubmit} className="space-y-3">
                  <Textarea
                    data-ocid="qa.textarea"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="What's on your mind? Ask anything about health, opportunities, or life..."
                    rows={3}
                    className="bg-card resize-none text-sm"
                  />
                  <Button
                    type="submit"
                    data-ocid="qa.submit_button"
                    disabled={submitMutation.isPending || !question.trim()}
                    className="w-full h-10 font-semibold"
                  >
                    {submitMutation.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4 mr-2" />
                    )}
                    Submit Anonymously
                  </Button>
                </form>
              </div>
            </div>

            {/* Questions list */}
            <div className="px-4 space-y-3">
              <h2 className="font-display font-bold text-base text-foreground">
                {isAdmin
                  ? `All Questions (${questions.length})`
                  : `Community Q&A (${questions.length})`}
              </h2>

              {isLoading ? (
                <>
                  {[1, 2, 3].map((i) => (
                    <Skeleton
                      key={i}
                      className="h-20 w-full rounded-2xl"
                      data-ocid="qa.loading_state"
                    />
                  ))}
                </>
              ) : questions.length === 0 ? (
                <div
                  data-ocid="qa.empty_state"
                  className="flex flex-col items-center justify-center py-12 text-center"
                >
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <span className="text-2xl">💬</span>
                  </div>
                  <p className="font-display font-bold text-foreground">
                    No questions yet
                  </p>
                  <p className="text-muted-foreground text-sm mt-1">
                    Be the first to ask!
                  </p>
                </div>
              ) : (
                questions.map((q, idx) => (
                  <QuestionItem
                    key={q.id.toString()}
                    q={q}
                    isAdmin={isAdmin}
                    index={idx + 1}
                  />
                ))
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="chat"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            transition={{ duration: 0.18 }}
          >
            <CounselingChat isAdmin={isAdmin} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
