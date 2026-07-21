import { Link } from "react-router-dom";
import { BookOpen, Code, GraduationCap, Sparkles, ArrowRight, CheckCircle2, Users, Zap } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function Home() {
  const features = [
    {
      icon: BookOpen,
      title: "学习通助手",
      description: "自动完成作业并上传，支持多种题型智能作答，节省大量时间",
      link: "/xuexitong",
      color: "from-blue-500 to-cyan-500",
      features: ["账号密码直登", "AI智能作答", "自动提交"],
    },
    {
      icon: GraduationCap,
      title: "期末复习助手",
      description: "本校真题库检索，AI生成模拟题型，贴合出题风格",
      link: "/review",
      color: "from-purple-500 to-pink-500",
      features: ["真题检索", "模拟题生成", "答案解析"],
    },
    {
      icon: Code,
      title: "AI代码助手",
      description: "多模型支持，代码纠错、重构、优化，支持GPT、Claude、通义千问",
      link: "/code-assistant",
      color: "from-green-500 to-emerald-500",
      features: ["多模型切换", "Bug修复", "代码优化"],
    },
  ];

  const stats = [
    { label: "注册用户", value: "10K+", icon: Users },
    { label: "作业完成", value: "50K+", icon: CheckCircle2 },
    { label: "响应速度", value: "<2s", icon: Zap },
  ];

  const testimonials = [
    {
      name: "张同学",
      major: "计算机学院",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Zhang",
      content: "代码助手太好用了，Bug修复效率提升了3倍，再也不用熬夜改代码了！",
      rating: 5,
    },
    {
      name: "李同学",
      major: "经管学院",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Li",
      content: "学习通自动作业功能太强大了，期末周省了好多时间，可以专心复习了。",
      rating: 5,
    },
    {
      name: "王同学",
      major: "文学院",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Wang",
      content: "期末复习助手的真题库非常全，模拟题也很贴合老师出题风格，帮了大忙！",
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden bg-white">
        <div className="container mx-auto relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center space-x-2 bg-gray-100 border border-gray-200 rounded-full px-4 py-2 mb-6">
              <Sparkles className="w-4 h-4 text-black" />
              <span className="text-sm text-gray-600">为大学生打造的AI助手平台</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="text-black">校园智能体</span>
              <br />
              <span className="text-gray-600 text-3xl md:text-5xl">让学习更高效</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              整合学习通自动化、期末复习、AI代码助手，一站式解决大学生学习痛点
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
              <Link
                to="/register"
                className="group px-8 py-4 bg-black text-white rounded-xl font-semibold text-lg hover:bg-gray-800 transition-all flex items-center space-x-2"
              >
                <span>立即开始</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/xuexitong"
                className="px-8 py-4 border border-gray-300 text-gray-700 rounded-xl font-semibold text-lg hover:bg-gray-50 transition-all"
              >
                查看功能
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 px-4 bg-gray-50">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="glass-card p-6 text-center hover-lift"
              >
                <stat.icon className="w-8 h-8 text-black mx-auto mb-3" />
                <div className="text-3xl font-bold text-black mb-1">{stat.value}</div>
                <div className="text-gray-600 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-black mb-4">核心功能</h2>
            <p className="text-gray-600 text-lg">三大核心模块，覆盖学习全场景</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Link
                key={index}
                to={feature.link}
                className="glass-card p-8 hover-lift group"
              >
                <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center mb-6 group-hover:bg-gray-800 transition-colors">
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                
                <h3 className="text-2xl font-bold text-black mb-3">
                  {feature.title}
                </h3>
                
                <p className="text-gray-600 mb-6 leading-relaxed">
                  {feature.description}
                </p>
                
                <ul className="space-y-2 mb-6">
                  {feature.features.map((item, idx) => (
                    <li key={idx} className="flex items-center space-x-2 text-sm text-gray-700">
                      <CheckCircle2 className="w-4 h-4 text-black" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                
                <div className="flex items-center text-black group-hover:text-gray-700 transition-colors">
                  <span className="font-semibold">了解更多</span>
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-black mb-4">用户评价</h2>
            <p className="text-gray-600 text-lg">看看大家怎么说</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="glass-card p-6"
              >
                <div className="flex items-center space-x-4 mb-4">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <div className="font-semibold text-black">{testimonial.name}</div>
                    <div className="text-sm text-gray-600">{testimonial.major}</div>
                  </div>
                </div>
                
                <div className="flex space-x-1 mb-3">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <span key={i} className="text-black">★</span>
                  ))}
                </div>
                
                <p className="text-gray-700 leading-relaxed">{testimonial.content}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto">
          <div className="glass-card p-12 text-center">
            <h2 className="text-4xl font-bold text-black mb-4">准备好开始了吗？</h2>
            <p className="text-gray-600 text-lg mb-8 max-w-2xl mx-auto">
              加入数万名大学生，体验AI驱动的高效学习
            </p>
            <Link
              to="/register"
              className="inline-flex items-center space-x-2 px-8 py-4 bg-black text-white rounded-xl font-semibold text-lg hover:bg-gray-800 transition-all"
            >
              <span>免费注册</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
