import { useState, useEffect } from "react";
import { Eye, EyeOff, LogIn, CheckCircle2, Clock, BookOpen, Send, AlertCircle, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";

type Assignment = {
  id: string;
  title: string;
  courseName: string;
  deadline: string;
  status: "pending" | "completed";
  questionCount: number;
  selected?: boolean;
};

type Step = "login" | "list" | "preview" | "done";
type LoginMode = "password" | "sms";

type Course = {
  id: string;
  name: string;
  classId: string;
  teacherName?: string;
  assignments?: Assignment[];
  isExpanded?: boolean;
};

export default function Xuexitong() {
  const [step, setStep] = useState<Step>("login");
  const [loginMode, setLoginMode] = useState<LoginMode>("password");
  const [showPassword, setShowPassword] = useState(false);
  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [smsCode, setSmsCode] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [previewAnswers, setPreviewAnswers] = useState<{ question: string; answer: string }[]>([]);
  const [sessionData, setSessionData] = useState<any>(null);
  const [error, setError] = useState<string>("");

  // 倒计时效果
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // 发送验证码
  const handleSendSMS = async () => {
    if (!phone || phone.length !== 11) {
      setError("请输入正确的手机号");
      return;
    }
    
    setIsLoading(true);
    setError("");
    
    try {
      const response = await fetch('http://localhost:8000/api/xuexitong/login/sms/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone })
      });

      const result = await response.json();

      if (response.ok && result.code === 200) {
        setCountdown(60); // 60秒倒计时
        setError(""); // 清空错误
        alert(result.message || "验证码已发送，请查收短信");
      } else {
        setError(result.detail || result.message || "发送验证码失败");
      }
    } catch (err: any) {
      console.error("发送验证码错误:", err);
      setError("网络错误，请检查后端服务是否启动");
    } finally {
      setIsLoading(false);
    }
  };

  // 验证码登录
  const handleSMSLogin = async () => {
    if (!phone || !smsCode) return;
    setIsLoading(true);
    setError("");
    
    try {
      const response = await fetch('http://localhost:8000/api/xuexitong/login/sms/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone,
          code: smsCode,
          fid: ""
        })
      });

      const result = await response.json();

      if (response.ok && result.code === 200) {
        setSessionData(result.data);
        await fetchAssignments(result.data);  // 修复：传递 result.data 而不是 result.data.session
        setStep("list");
      } else {
        const errorMsg = result.detail || result.message || "登录失败，请检查验证码";
        console.error("登录失败:", result);
        setError(errorMsg);
      }
    } catch (err: any) {
      console.error("登录错误:", err);
      setError("网络错误，请确认后端服务是否启动");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!account || !password) return;
    setIsLoading(true);
    setError("");
    
    try {
      // 调用后端真实登录 API
      const response = await fetch('http://localhost:8000/api/xuexitong/login/password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          account,
          password,
          fid: ""
        })
      });

      const result = await response.json();

      if (response.ok && result.code === 200) {
        // 登录成功，保存 session 数据
        console.log("登录成功，返回的数据:", result.data);
        setSessionData(result.data);
        
        // 获取作业列表
        await fetchAssignments(result.data);  // 修复：传递 result.data 而不是 result.data.session
        
        setStep("list");
      } else {
        // 登录失败，显示详细错误信息
        const errorMsg = result.detail || result.message || "登录失败，请检查手机号和密码";
        console.error("登录失败:", result);
        setError(errorMsg);
      }
    } catch (err: any) {
      console.error("登录错误:", err);
      setError("网络错误，请确认：\n1. 后端服务是否启动 (http://localhost:8000)\n2. 网络连接是否正常\n3. 手机号和密码是否正确");
    } finally {
      setIsLoading(false);
    }
  };

  // 获取单个课程的作业
  const fetchCourseAssignments = async (course: Course, session: any): Promise<Assignment[]> => {
    try {
      console.log(`正在获取课程 "${course.name}" 的作业...`, {
        courseId: course.id,
        classId: course.classId
      });

      const assignmentsResponse = await fetch(
        `http://localhost:8000/api/xuexitong/assignments?session_id=${session.session_id}&course_id=${course.id}&class_id=${course.classId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      if (assignmentsResponse.ok) {
        const assignmentsResult = await assignmentsResponse.json();
        console.log(`课程 "${course.name}" 的作业数据:`, assignmentsResult);
        
        if (assignmentsResult.code === 200 && assignmentsResult.data?.assignments) {
          return assignmentsResult.data.assignments.map((a: any) => ({
            id: a.id || a.workId || "",
            title: a.title || "未命名作业",
            courseName: course.name,
            deadline: a.deadline || a.endTime || "未设置截止时间",
            status: a.status === "已完成" || a.status === "completed" ? "completed" : "pending",
            questionCount: a.questionCount || 0,
          })).filter((a: Assignment) => a.id);
        }
      }
    } catch (err) {
      console.error(`获取课程 "${course.name}" 的作业异常:`, err);
    }
    return [];
  };

  // 切换课程展开/折叠，并按需获取作业
  const toggleCourseExpand = async (courseId: string) => {
    const courseIndex = courses.findIndex(c => c.id === courseId);
    if (courseIndex === -1) return;

    const course = courses[courseIndex];
    const newCourses = [...courses];

    // 如果还没有获取过作业，就去获取
    if (!newCourses[courseIndex].assignments && sessionData) {
      setIsLoading(true);
      const assignments = await fetchCourseAssignments(course, sessionData);
      newCourses[courseIndex] = { ...course, assignments, isExpanded: true };
      setIsLoading(false);
    } else {
      // 已经有作业了，直接切换展开状态
      newCourses[courseIndex] = { ...course, isExpanded: !course.isExpanded };
    }

    setCourses(newCourses);
  };

  const fetchAssignments = async (session: any) => {
    try {
      console.log("fetchAssignments 接收到的 session 数据:", session);
      setIsLoading(true);
      
      // 1. 先获取课程列表
      const coursesResponse = await fetch(
        `http://localhost:8000/api/xuexitong/courses?session_id=${session.session_id}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      console.log("课程列表请求 URL:", `http://localhost:8000/api/xuexitong/courses?session_id=${session.session_id}`);

      if (!coursesResponse.ok) {
        console.error("获取课程列表失败", coursesResponse.status);
        setError("获取课程列表失败，请重新登录");
        setAssignments([]);
        return;
      }

      const coursesResult = await coursesResponse.json();
      console.log("课程列表原始数据:", coursesResult);

      if (coursesResult.code !== 200 || !coursesResult.data?.courses) {
        console.error("课程数据格式错误", coursesResult);
        setError("课程数据格式错误");
        setAssignments([]);
        return;
      }

      const courses = coursesResult.data.courses;
      console.log("解析后的课程数据:", courses);

      // 保存课程列表：后端已解析为真实“我学的课”结构
      const formattedCourses: Course[] = courses.map((c: any) => {
        const courseId = c.courseId || c.id || "";
        const classId = c.classId || "";
        const courseName = c.name || "未知课程";
        const teacherName = c.teacherName || "";
        
        console.log(`课程 "${courseName}" - courseId: ${courseId}, classId: ${classId}`);
        
        return {
          id: String(courseId),
          name: courseName,
          classId: String(classId),
          teacherName,
          assignments: undefined, // 初始为空，点击时获取
          isExpanded: false,
        };
      }).filter((c: Course) => c.id && c.classId && c.name !== "未知课程");
      
      setCourses(formattedCourses);
      console.log(`成功获取 ${formattedCourses.length} 门有效课程:`, formattedCourses);

      // 2. 同时获取所有课程的作业（还是只获取前5门避免请求过多）
      const allAssignments: Assignment[] = [];

      for (const course of formattedCourses.slice(0, 5)) { 
        const assignments = await fetchCourseAssignments(course, session);
        allAssignments.push(...assignments);
      }

      // 3. 设置作业列表
      setAssignments(allAssignments);
      console.log(`总共获取到 ${allAssignments.length} 个作业`);
      
      if (allAssignments.length === 0 && formattedCourses.length > 0) {
        setError("暂无待完成的作业");
      }
      
    } catch (err) {
      console.error("获取作业失败:", err);
      setError("获取作业失败: " + (err as Error).message);
      setAssignments([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAutoAnswer = async (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setIsLoading(true);
    setError("");
    
    try {
      // 调用后端 AI 自动作答 API
      const response = await fetch('http://localhost:8000/api/xuexitong/work/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          work_id: assignment.id,
          auto_mode: false  // 先预览，不自动提交
        })
      });

      const result = await response.json();

      if (response.ok && result.code === 200) {
        // AI 生成成功，显示预览
        const questions = result.data.questions || [];
        const answers = result.data.answers || [];
        
        // 组合问题和答案
        const previewData = questions.map((q: any, index: number) => ({
          question: q.title || q.question || `问题 ${index + 1}`,
          answer: answers[index]?.content || answers[index] || "暂无答案"
        }));
        
        setPreviewAnswers(previewData);
        setStep("preview");
      } else {
        setError(result.detail || result.message || "AI 作答失败");
      }
    } catch (err: any) {
      console.error("AI作答错误:", err);
      setError("网络错误，请检查后端服务是否启动");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setError("");
    
    try {
      // 调用后端 API 正式提交作业
      const response = await fetch('http://localhost:8000/api/xuexitong/work/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          work_id: selectedAssignment?.id,
          auto_mode: true  // 全自动提交
        })
      });

      const result = await response.json();

      if (response.ok && result.code === 200) {
        // 提交成功，更新作业状态
        setAssignments((prev) =>
          prev.map((a) => (a.id === selectedAssignment?.id ? { ...a, status: "completed" as const } : a))
        );
        setStep("done");
      } else {
        setError(result.detail || result.message || "提交失败");
      }
    } catch (err: any) {
      console.error("提交错误:", err);
      setError("网络错误，请检查后端服务是否启动");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-3xl">
          {/* Header */}
          <div className="mb-10 text-center">
            <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-black mb-2">学习通助手</h1>
            <p className="text-gray-600">AI智能作答，一键自动提交作业</p>
          </div>

          {/* Step Indicators */}
          <div className="flex items-center justify-center space-x-4 mb-10">
            {[
              { key: "login", label: "登录账号" },
              { key: "list", label: "作业列表" },
              { key: "preview", label: "预览答案" },
              { key: "done", label: "完成提交" },
            ].map((s, i) => {
              const steps: Step[] = ["login", "list", "preview", "done"];
              const currentIdx = steps.indexOf(step);
              const thisIdx = steps.indexOf(s.key as Step);
              const isActive = s.key === step;
              const isDone = thisIdx < currentIdx;
              return (
                <div key={s.key} className="flex items-center">
                  <div className={`flex flex-col items-center ${i < 3 ? "mr-4" : ""}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                      isDone ? "bg-black text-white" :
                      isActive ? "bg-black text-white ring-4 ring-gray-200" :
                      "bg-gray-200 text-gray-500"
                    }`}>
                      {isDone ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                    </div>
                    <span className={`text-xs mt-1 hidden sm:block ${isActive ? "text-black" : "text-gray-500"}`}>{s.label}</span>
                  </div>
                  {i < 3 && <div className={`h-px w-8 ${isDone ? "bg-black" : "bg-gray-200"} mb-4`} />}
                </div>
              );
            })}
          </div>

          {/* Step: Login */}
          {step === "login" && (
            <div className="glass-card p-8">
              <h2 className="text-xl font-bold text-black mb-6">登录学习通账号</h2>

              {/* 登录模式切换 */}
              <div className="flex justify-center mb-6">
                <div className="inline-flex glass-card p-1">
                  <button
                    onClick={() => setLoginMode("password")}
                    className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${
                      loginMode === "password"
                        ? "bg-black text-white"
                        : "text-gray-600 hover:text-black"
                    }`}
                  >
                    密码登录
                  </button>
                  <button
                    onClick={() => setLoginMode("sms")}
                    className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${
                      loginMode === "sms"
                        ? "bg-black text-white"
                        : "text-gray-600 hover:text-black"
                    }`}
                  >
                    验证码登录
                  </button>
                </div>
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6 flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-gray-700">
                  安全说明：您的账号密码仅在本次会话中临时使用，提交完成后立即销毁，不会被持久化存储。
                </p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              {/* 密码登录表单 */}
              {loginMode === "password" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-700 mb-2">手机号</label>
                    <input
                      type="text"
                      placeholder="请输入手机号"
                      value={account}
                      onChange={(e) => setAccount(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-black placeholder-gray-400 focus:outline-none focus:border-black transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-2">密码</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="请输入密码"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-black placeholder-gray-400 focus:outline-none focus:border-black transition-colors pr-12"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 hover:text-black transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={handleLogin}
                    disabled={!account || !password || isLoading}
                    className="w-full py-3 bg-black text-white rounded-lg font-semibold hover:bg-gray-800 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {isLoading ? (
                      <><Loader2 className="w-5 h-5 animate-spin" /><span>登录中...</span></>
                    ) : (
                      <><LogIn className="w-5 h-5" /><span>登录并获取作业</span></>
                    )}
                  </button>
                </div>
              )}

              {/* 验证码登录表单 */}
              {loginMode === "sms" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-700 mb-2">手机号</label>
                    <input
                      type="text"
                      placeholder="请输入手机号"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-lg px-4 py-3 text-black placeholder-gray-400 focus:outline-none focus:border-black transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-2">验证码</label>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        placeholder="请输入验证码"
                        value={smsCode}
                        onChange={(e) => setSmsCode(e.target.value)}
                        className="flex-1 bg-white border border-gray-300 rounded-lg px-4 py-3 text-black placeholder-gray-400 focus:outline-none focus:border-black transition-colors"
                      />
                      <button
                        onClick={handleSendSMS}
                        disabled={countdown > 0 || isLoading || !phone}
                        className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        {countdown > 0 ? `${countdown}秒` : "发送验证码"}
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={handleSMSLogin}
                    disabled={!phone || !smsCode || isLoading}
                    className="w-full py-3 bg-black text-white rounded-lg font-semibold hover:bg-gray-800 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {isLoading ? (
                      <><Loader2 className="w-5 h-5 animate-spin" /><span>登录中...</span></>
                    ) : (
                      <><LogIn className="w-5 h-5" /><span>登录并获取作业</span></>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Step: List */}
          {step === "list" && (
            <div className="glass-card p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-black">学习通工作台</h2>
                <button
                  onClick={() => { setStep("login"); setAccount(""); setPassword(""); setPhone(""); setSmsCode(""); }}
                  className="text-sm text-gray-600 hover:text-black transition-colors"
                >
                  退出登录
                </button>
              </div>

              {/* 用户信息 */}
              {sessionData?.user_info && (
                <div className="bg-gradient-to-r from-black to-gray-800 rounded-xl p-6 mb-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold">{sessionData.user_info.name || "同学"}</h3>
                      <p className="text-sm text-gray-300 mt-1">已登录学习通</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{courses.length}</div>
                      <div className="text-xs text-gray-300">门课程</div>
                    </div>
                  </div>
                </div>
              )}

              {/* 课程列表（全部显示，可展开） */}
              <h3 className="text-lg font-semibold text-black mb-4">我的课程（点击展开查看作业）</h3>
              
              {courses.length > 0 && (
                <div className="space-y-3 mb-6">
                  {courses.map((course) => (
                    <div 
                      key={course.id} 
                      className={`border rounded-xl p-4 transition-all cursor-pointer ${
                        course.isExpanded ? "border-black bg-gray-50" : "border-gray-200 bg-white hover:border-black"
                      }`}
                      onClick={() => toggleCourseExpand(course.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold text-black">{course.name}</h4>
                          {course.teacherName && (
                            <p className="text-sm text-gray-500 mt-1">{course.teacherName}</p>
                          )}
                          {course.assignments && course.assignments.length > 0 && (
                            <p className="text-xs text-gray-400 mt-1">
                              共 {course.assignments.length} 个作业
                            </p>
                          )}
                        </div>
                        <div className="text-gray-400">
                          {course.isExpanded ? "收起" : "展开"}
                        </div>
                      </div>

                      {/* 展开后的作业列表 */}
                      {course.isExpanded && course.assignments && (
                        <div className="mt-4 border-t border-gray-200 pt-4 space-y-3">
                          {course.assignments.length === 0 ? (
                            <p className="text-sm text-gray-500 text-center py-2">暂无作业</p>
                          ) : (
                            course.assignments.map((a) => (
                              <div key={a.id} className={`p-3 rounded-lg border transition-all ${
                                a.status === "completed"
                                  ? "border-gray-200 bg-gray-50 opacity-70"
                                  : "border-gray-100 bg-white"
                              }`}>
                                <div className="flex items-center justify-between">
                                  <div>
                                    <h5 className="font-medium text-black">{a.title}</h5>
                                    <div className="flex items-center space-x-2 mt-1 text-xs text-gray-500">
                                      <span>{a.questionCount}道题</span>
                                      <span>·</span>
                                      <span>截止：{a.deadline}</span>
                                    </div>
                                  </div>
                                  <div>
                                    {a.status === "completed" ? (
                                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                                        已完成
                                      </span>
                                    ) : (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation(); // 防止触发课程展开
                                          handleAutoAnswer(a);
                                        }}
                                        disabled={isLoading}
                                        className="px-3 py-1.5 bg-black text-white rounded text-xs hover:bg-gray-800 transition-all disabled:opacity-50"
                                      >
                                        AI作答
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <h3 className="text-lg font-semibold text-black mb-4">全部未完成作业</h3>
              
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}
              
              {isLoading && (
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-gray-400 mb-4" />
                  <p className="text-gray-600">正在加载作业列表...</p>
                </div>
              )}
              
              {!isLoading && assignments.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 bg-gray-50 rounded-xl">
                  <BookOpen className="w-12 h-12 text-gray-300 mb-4" />
                  <p className="text-gray-600 text-lg mb-2">暂无待完成的作业</p>
                  <p className="text-gray-400 text-sm">太棒了！你已经完成了所有作业 🎉</p>
                </div>
              )}
              
              {!isLoading && assignments.length > 0 && (
                <div className="space-y-4">
                {assignments.map((a) => (
                  <div key={a.id} className={`p-4 rounded-xl border transition-all ${
                    a.status === "completed"
                      ? "border-gray-300 bg-gray-50 opacity-60"
                      : "border-gray-200 bg-white hover:border-black"
                  }`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-black">{a.title}</h3>
                        <p className="text-sm text-gray-600 mt-1">{a.courseName} · {a.questionCount}道题</p>
                        <div className="flex items-center space-x-1 mt-2 text-xs text-gray-500">
                          <Clock className="w-3 h-3" />
                          <span>截止：{a.deadline}</span>
                        </div>
                      </div>
                      <div>
                        {a.status === "completed" ? (
                          <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm flex items-center space-x-1">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>已完成</span>
                          </span>
                        ) : (
                          <button
                            onClick={() => handleAutoAnswer(a)}
                            disabled={isLoading}
                            className="px-4 py-2 bg-black text-white rounded-lg text-sm hover:bg-gray-800 hover:shadow-lg transition-all disabled:opacity-50"
                          >
                            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "AI作答"}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                </div>
              )}
            </div>
          )}

          {/* Step: Preview */}
          {step === "preview" && (
            <div className="glass-card p-8">
              <h2 className="text-xl font-bold text-black mb-2">预览AI生成答案</h2>
              <p className="text-gray-600 text-sm mb-6">{selectedAssignment?.title} · {selectedAssignment?.courseName}</p>
              <div className="space-y-4 mb-6">
                {previewAnswers.map((qa, i) => (
                  <div key={i} className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                    <p className="text-sm text-gray-600 mb-2">{qa.question}</p>
                    <p className="text-black">{qa.answer}</p>
                  </div>
                ))}
              </div>
              <div className="flex space-x-4">
                <button
                  onClick={() => setStep("list")}
                  className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
                >
                  返回修改
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="flex-1 py-3 bg-black text-white rounded-lg font-semibold hover:bg-gray-800 hover:shadow-lg transition-all flex items-center justify-center space-x-2"
                >
                  {isLoading ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /><span>提交中...</span></>
                  ) : (
                    <><Send className="w-5 h-5" /><span>确认提交</span></>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Step: Done */}
          {step === "done" && (
            <div className="glass-card p-12 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-black" />
              </div>
              <h2 className="text-2xl font-bold text-black mb-3">作业提交成功！</h2>
              <p className="text-gray-600 mb-8">《{selectedAssignment?.title}》已成功提交到学习通</p>
              <div className="flex space-x-4">
                <button
                  onClick={() => setStep("list")}
                  className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
                >
                  继续完成作业
                </button>
                <button
                  onClick={() => { setStep("login"); setAccount(""); setPassword(""); }}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all"
                >
                  退出登录
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
