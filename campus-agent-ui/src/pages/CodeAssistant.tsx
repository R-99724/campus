import { useState } from "react";
import { Code, Send, Copy, Check, RefreshCw, Loader2, Cpu, Zap, Bug, FileCode2 } from "lucide-react";
import Navbar from "@/components/Navbar";

type ModelType = "qwen-code" | "gpt-4o" | "claude-3";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  codeBlock?: string;
  model?: ModelType;
  timestamp: Date;
};

const modelInfo: Record<ModelType, { name: string; desc: string; badge: string }> = {
  "qwen-code": { name: "通义千问Code", desc: "快速响应，免费使用", badge: "免费" },
  "gpt-4o": { name: "GPT-4o", desc: "精细重构，逻辑优化", badge: "高级" },
  "claude-3": { name: "Claude 3", desc: "超长上下文，项目级调试", badge: "高级" },
};

const quickActions = [
  { icon: Bug, label: "修复Bug", prompt: "请帮我修复以下代码中的Bug：" },
  { icon: Zap, label: "性能优化", prompt: "请优化以下代码的性能：" },
  { icon: RefreshCw, label: "代码重构", prompt: "请重构以下代码，提高可读性：" },
  { icon: FileCode2, label: "添加注释", prompt: "请为以下代码添加详细注释：" },
];

export default function CodeAssistant() {
  const [selectedModel, setSelectedModel] = useState<ModelType>("qwen-code");
  const [inputCode, setInputCode] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  const handleSend = async (prefix?: string) => {
    const content = prefix ? `${prefix}\n\n${inputCode}` : inputCode;
    if (!content.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputCode("");
    setIsProcessing(true);

    await new Promise((r) => setTimeout(r, 2500));

    const assistantMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: "已为你分析并优化代码，以下是修改后的版本：",
      codeBlock: `// 优化后的代码
function fibonacci(n: number): number {
  // 使用动态规划替代递归，避免重复计算
  if (n <= 1) return n;
  
  let prev = 0;
  let curr = 1;
  
  for (let i = 2; i <= n; i++) {
    const next = prev + curr;
    prev = curr;
    curr = next;
  }
  
  return curr;
}

// 时间复杂度：O(n)
// 空间复杂度：O(1)`,
      model: selectedModel,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, assistantMsg]);
    setIsProcessing(false);
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-5xl">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Code className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-black mb-2">AI代码助手</h1>
            <p className="text-gray-600">多模型支持 · 代码纠错 · 重构优化 · 注释生成</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-4">
              {/* Model Selection */}
              <div className="glass-card p-4">
                <h3 className="text-sm font-semibold text-gray-400 mb-3">选择模型</h3>
                <div className="space-y-2">
                  {(Object.keys(modelInfo) as ModelType[]).map((model) => (
                    <button
                      key={model}
                      onClick={() => setSelectedModel(model)}
                      className={`w-full p-3 rounded-lg text-left transition-all ${
                        selectedModel === model
                          ? "bg-primary/20 border border-primary/40"
                          : "bg-dark-lighter border border-white/5 hover:border-white/20"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-white">{modelInfo[model].name}</span>
                        <span className={`px-2 py-0.5 rounded text-xs ${
                          modelInfo[model].badge === "免费"
                            ? "bg-accent-green/20 text-accent-green"
                            : "bg-accent-orange/20 text-accent-orange"
                        }`}>
                          {modelInfo[model].badge}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{modelInfo[model].desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="glass-card p-4">
                <h3 className="text-sm font-semibold text-gray-400 mb-3">快捷操作</h3>
                <div className="space-y-2">
                  {quickActions.map((action) => (
                    <button
                      key={action.label}
                      onClick={() => {
                        setInputCode(action.prompt);
                      }}
                      className="w-full flex items-center space-x-3 p-3 rounded-lg bg-dark-lighter border border-white/5 hover:border-primary/30 transition-all text-left"
                    >
                      <action.icon className="w-4 h-4 text-primary" />
                      <span className="text-sm text-gray-300">{action.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 技术栈标识 */}
              <div className="glass-card p-4">
                <h3 className="text-sm font-semibold text-gray-400 mb-3">底层能力</h3>
                <div className="space-y-2 text-xs text-gray-500">
                  <div className="flex items-center space-x-2">
                    <Cpu className="w-3 h-3" />
                    <span>Dify 工作流编排</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Cpu className="w-3 h-3" />
                    <span>Qwen3 大模型</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Cpu className="w-3 h-3" />
                    <span>多模型API网关</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Chat Area */}
            <div className="lg:col-span-3">
              <div className="glass-card flex flex-col h-[600px]">
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {messages.length === 0 && (
                    <div className="text-center py-20">
                      <Code className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                      <p className="text-gray-500 text-lg">粘贴代码或描述你的需求</p>
                      <p className="text-gray-600 text-sm mt-2">支持Python、Java、JavaScript、C++等主流语言</p>
                    </div>
                  )}
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div className={`max-w-[80%] ${
                        msg.role === "user"
                          ? "bg-primary/20 border border-primary/30"
                          : "bg-dark-lighter border border-white/10"
                      } rounded-xl p-4`}>
                        {msg.model && (
                          <div className="flex items-center space-x-2 mb-2">
                            <Cpu className="w-3 h-3 text-accent-green" />
                            <span className="text-xs text-accent-green">{modelInfo[msg.model].name}</span>
                          </div>
                        )}
                        <p className="text-gray-200 text-sm whitespace-pre-wrap">{msg.content}</p>
                        {msg.codeBlock && (
                          <div className="mt-3 relative">
                            <div className="bg-dark-darker rounded-lg p-4 overflow-x-auto">
                              <pre className="text-sm text-gray-300 font-mono">{msg.codeBlock}</pre>
                            </div>
                            <button
                              onClick={() => handleCopy(msg.codeBlock!, msg.id)}
                              className="absolute top-2 right-2 p-2 rounded bg-dark-lighter/80 hover:bg-dark-lighter text-gray-400 hover:text-white transition-colors"
                            >
                              {copied === msg.id ? <Check className="w-4 h-4 text-accent-green" /> : <Copy className="w-4 h-4" />}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {isProcessing && (
                    <div className="flex justify-start">
                      <div className="bg-dark-lighter border border-white/10 rounded-xl p-4 flex items-center space-x-3">
                        <Loader2 className="w-4 h-4 animate-spin text-primary" />
                        <span className="text-sm text-gray-400">
                          {modelInfo[selectedModel].name} 正在处理...
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input Area */}
                <div className="border-t border-white/10 p-4">
                  <div className="flex space-x-3">
                    <textarea
                      value={inputCode}
                      onChange={(e) => setInputCode(e.target.value)}
                      placeholder="粘贴代码或描述你的需求..."
                      rows={3}
                      className="flex-1 bg-dark-lighter border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-primary transition-colors resize-none font-mono text-sm"
                    />
                    <button
                      onClick={() => handleSend()}
                      disabled={!inputCode.trim() || isProcessing}
                      className="self-end px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:shadow-lg hover:shadow-green-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
