import { useState } from "react";
import { GraduationCap, Search, FileText, Sparkles, Loader2, BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import Navbar from "@/components/Navbar";

type QuestionType = "choice" | "judge" | "short" | "calc";

type GeneratedQuestion = {
  id: string;
  type: QuestionType;
  content: string;
  options?: string[];
  answer: string;
  explanation: string;
  expanded: boolean;
};

const courseList = [
  "高等数学", "线性代数", "大学物理", "数据结构", "计算机网络",
  "操作系统", "马克思主义原理", "大学英语", "概率论与数理统计",
];

export default function Review() {
  const [selectedCourse, setSelectedCourse] = useState("");
  const [keyword, setKeyword] = useState("");
  const [questionTypes, setQuestionTypes] = useState<QuestionType[]>(["choice", "short"]);
  const [questionCount, setQuestionCount] = useState(5);
  const [isGenerating, setIsGenerating] = useState(false);
  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [activeTab, setActiveTab] = useState<"generate" | "search">("generate");

  const typeLabels: Record<QuestionType, string> = {
    choice: "选择题",
    judge: "判断题",
    short: "简答题",
    calc: "计算题",
  };

  const toggleType = (type: QuestionType) => {
    setQuestionTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleGenerate = async () => {
    if (!selectedCourse) return;
    setIsGenerating(true);
    await new Promise((r) => setTimeout(r, 2500));

    const mockQuestions: GeneratedQuestion[] = [
      {
        id: "1",
        type: "choice",
        content: "设函数f(x)在x=0处连续，且lim(x→0) f(x)/x = 1，则f(0)=",
        options: ["A. 0", "B. 1", "C. -1", "D. 不存在"],
        answer: "A",
        explanation: "因为f(x)在x=0处连续，所以f(0)=lim(x→0)f(x)。由lim(x→0)f(x)/x=1，而分母x→0，故分子f(x)也必须→0，即f(0)=0。",
        expanded: false,
      },
      {
        id: "2",
        type: "choice",
        content: "下列级数中，收敛的是",
        options: ["A. Σ(1/n)", "B. Σ(1/n²)", "C. Σ(n/(n+1))", "D. Σ((-1)^n · n)"],
        answer: "B",
        explanation: "A为调和级数，发散；B为p级数(p=2>1)，收敛；C的通项不趋于0，发散；D的通项不趋于0，发散。",
        expanded: false,
      },
      {
        id: "3",
        type: "short",
        content: "简述拉格朗日中值定理的内容及其几何意义。",
        answer: "拉格朗日中值定理：如果函数f(x)在闭区间[a,b]上连续，在开区间(a,b)内可导，则至少存在一点ξ∈(a,b)，使得f'(ξ)=(f(b)-f(a))/(b-a)。",
        explanation: "几何意义：在曲线y=f(x)的弧AB上至少存在一点C，使得该点的切线平行于弦AB。这说明连续可导曲线上必有切线与弦平行的点。",
        expanded: false,
      },
      {
        id: "4",
        type: "calc",
        content: "计算定积分 ∫₀¹ x·e^x dx",
        answer: "∫₀¹ x·e^x dx = 1",
        explanation: "使用分部积分法：设u=x, dv=e^x dx，则du=dx, v=e^x。∫₀¹ x·e^x dx = [x·e^x]₀¹ - ∫₀¹ e^x dx = e - [e^x]₀¹ = e - (e-1) = 1。",
        expanded: false,
      },
      {
        id: "5",
        type: "judge",
        content: "连续函数在闭区间上必定可积。",
        answer: "正确",
        explanation: "根据黎曼积分的可积性定理，连续函数在闭区间上一定是可积的。这是因为连续函数在闭区间上一致连续，满足可积的充要条件。",
        expanded: false,
      },
    ];

    setQuestions(mockQuestions);
    setIsGenerating(false);
  };

  const toggleExpanded = (id: string) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, expanded: !q.expanded } : q))
    );
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Header */}
          <div className="mb-10 text-center">
            <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center mx-auto mb-4">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-black mb-2">期末复习助手</h1>
            <p className="text-gray-600">本校题库检索 + AI智能生成模拟题</p>
          </div>

          {/* Tab Switch */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex glass-card p-1">
              <button
                onClick={() => setActiveTab("generate")}
                className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${
                  activeTab === "generate"
                    ? "bg-black text-white"
                    : "text-gray-600 hover:text-black"
                }`}
              >
                <Sparkles className="w-4 h-4 inline mr-2" />
                AI生成模拟题
              </button>
              <button
                onClick={() => setActiveTab("search")}
                className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${
                  activeTab === "search"
                    ? "bg-black text-white"
                    : "text-gray-600 hover:text-black"
                }`}
              >
                <Search className="w-4 h-4 inline mr-2" />
                搜索真题库
              </button>
            </div>
          </div>

          {/* Generate Tab */}
          {activeTab === "generate" && (
            <div className="glass-card p-8">
              <h2 className="text-lg font-bold text-black mb-6">设置生成参数</h2>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm text-gray-700 mb-2">选择课程</label>
                  <div className="flex flex-wrap gap-2">
                    {courseList.map((course) => (
                      <button
                        key={course}
                        onClick={() => setSelectedCourse(course)}
                        className={`px-4 py-2 rounded-lg text-sm transition-all ${
                          selectedCourse === course
                            ? "bg-black text-white"
                            : "bg-gray-100 text-gray-700 border border-gray-200 hover:border-gray-400"
                        }`}
                      >
                        {course}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-700 mb-2">知识点/章节（可选）</label>
                  <input
                    type="text"
                    placeholder="例如：极限、连续、积分..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-black placeholder-gray-400 focus:outline-none focus:border-black transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-700 mb-2">题型</label>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(typeLabels) as QuestionType[]).map((type) => (
                      <button
                        key={type}
                        onClick={() => toggleType(type)}
                        className={`px-4 py-2 rounded-lg text-sm transition-all ${
                          questionTypes.includes(type)
                            ? "bg-black text-white border border-black"
                            : "bg-gray-100 text-gray-700 border border-gray-200 hover:border-gray-400"
                        }`}
                      >
                        {typeLabels[type]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 数量 */}
                <div className="mb-6">
                  <label className="block text-sm text-gray-400 mb-2">题目数量：{questionCount}题</label>
                  <input
                    type="range"
                    min="3"
                    max="20"
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="w-full h-2 bg-dark-lighter rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>3</span>
                    <span>20</span>
                  </div>
                </div>

                {/* 生成按钮 */}
                <button
                  onClick={handleGenerate}
                  disabled={!selectedCourse || isGenerating}
                  className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold text-lg hover:shadow-2xl hover:shadow-purple-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {isGenerating ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /><span>AI正在生成中...</span></>
                  ) : (
                    <><Sparkles className="w-5 h-5" /><span>生成模拟题</span></>
                  )}
                </button>
              </div>

              {/* 生成结果 */}
              {questions.length > 0 && (
                <div className="space-y-4 animate-slide-up">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-white">
                      <FileText className="w-5 h-5 inline mr-2 text-purple-400" />
                      生成结果（{questions.length}题）
                    </h2>
                  </div>
                  {questions.map((q, i) => (
                    <div key={q.id} className="glass-card p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className="px-2 py-0.5 bg-primary/20 text-primary text-xs rounded">
                              {typeLabels[q.type]}
                            </span>
                            <span className="text-xs text-gray-500">第{i + 1}题</span>
                          </div>
                          <p className="text-white font-medium mb-2">{q.content}</p>
                          {q.options && (
                            <div className="space-y-1 ml-4 mb-2">
                              {q.options.map((opt, idx) => (
                                <p key={idx} className="text-sm text-gray-300">{opt}</p>
                              ))}
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => toggleExpanded(q.id)}
                          className="text-gray-400 hover:text-white transition-colors ml-4"
                        >
                          {q.expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </button>
                      </div>
                      {q.expanded && (
                        <div className="mt-4 pt-4 border-t border-white/10 animate-fade-in">
                          <div className="mb-2">
                            <span className="text-xs text-accent-green font-semibold">答案：</span>
                            <span className="text-white ml-2">{q.answer}</span>
                          </div>
                          <div>
                            <span className="text-xs text-accent-orange font-semibold">解析：</span>
                            <p className="text-gray-300 text-sm mt-1">{q.explanation}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Search Tab */}
          {activeTab === "search" && (
            <div className="glass-card p-8 animate-fade-in">
              <h2 className="text-lg font-bold text-white mb-6">搜索本校真题库</h2>
              <div className="relative mb-6">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索课程名、知识点或题目关键词..."
                  className="w-full bg-dark-lighter border border-white/10 rounded-xl pl-12 pr-4 py-4 text-white placeholder-gray-500 focus:outline-none focus:border-primary transition-colors"
                />
              </div>
              <div className="text-center py-12">
                <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-500">输入关键词搜索本校历年真题</p>
                <p className="text-gray-600 text-sm mt-2">已收录 1000+ 本校真题</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
