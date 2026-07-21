import { User, Mail, Calendar, Crown, CreditCard, Settings, LogOut, Zap } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function UserProfile() {
  const userInfo = {
    nickname: "张同学",
    email: "zhang@example.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=User",
    memberLevel: "premium" as "free" | "premium",
    quotaRemaining: 8500,
    quotaTotal: 10000,
    joinDate: "2026-01-15",
  };

  const usageHistory = [
    { date: "2026-07-03", feature: "学习通助手", tokens: 1200, model: "通义千问" },
    { date: "2026-07-02", feature: "AI代码助手", tokens: 3500, model: "GPT-4o" },
    { date: "2026-07-01", feature: "期末复习", tokens: 800, model: "通义千问" },
  ];

  const memberPlans = [
    {
      name: "免费版",
      price: "¥0",
      period: "/永久",
      features: ["通义千问模型", "每日100次额度", "基础功能"],
      current: userInfo.memberLevel === "free",
    },
    {
      name: "高级会员",
      price: "¥29",
      period: "/月",
      features: ["GPT-4o + Claude 3", "无限次数", "全部功能", "优先支持"],
      current: userInfo.memberLevel === "premium",
      recommended: true,
    },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-5xl">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* User Card */}
              <div className="glass-card p-6 text-center">
                <img
                  src={userInfo.avatar}
                  alt={userInfo.nickname}
                  className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-primary/20"
                />
                <h2 className="text-xl font-bold text-white mb-1">{userInfo.nickname}</h2>
                <p className="text-sm text-gray-400 mb-4">{userInfo.email}</p>
                
                {userInfo.memberLevel === "premium" ? (
                  <div className="inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-accent-orange to-yellow-500 rounded-full">
                    <Crown className="w-4 h-4 text-white" />
                    <span className="text-sm font-semibold text-white">高级会员</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center space-x-2 px-4 py-2 bg-dark-lighter rounded-full">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-400">免费用户</span>
                  </div>
                )}

                <div className="mt-4 flex items-center space-x-2 text-xs text-gray-500">
                  <Calendar className="w-3 h-3" />
                  <span>加入时间：{userInfo.joinDate}</span>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="glass-card p-6">
                <h3 className="text-sm font-semibold text-gray-400 mb-4">快捷操作</h3>
                <div className="space-y-2">
                  <button className="w-full flex items-center space-x-3 p-3 rounded-lg bg-dark-lighter hover:bg-dark transition-colors text-left">
                    <Settings className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-300">账号设置</span>
                  </button>
                  <button className="w-full flex items-center space-x-3 p-3 rounded-lg bg-dark-lighter hover:bg-dark transition-colors text-left">
                    <CreditCard className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-300">充值记录</span>
                  </button>
                  <button className="w-full flex items-center space-x-3 p-3 rounded-lg bg-dark-lighter hover:bg-red-500/10 hover:border-red-500/30 border border-transparent transition-all text-left">
                    <LogOut className="w-4 h-4 text-red-400" />
                    <span className="text-sm text-red-400">退出登录</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Quota Card */}
              <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white">剩余额度</h3>
                  <Zap className="w-5 h-5 text-accent-orange" />
                </div>
                <div className="mb-3">
                  <div className="flex items-end justify-between mb-2">
                    <span className="text-3xl font-bold text-white">{userInfo.quotaRemaining.toLocaleString()}</span>
                    <span className="text-sm text-gray-400">/ {userInfo.quotaTotal.toLocaleString()} tokens</span>
                  </div>
                  <div className="w-full h-3 bg-dark-lighter rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-accent-green rounded-full transition-all"
                      style={{ width: `${(userInfo.quotaRemaining / userInfo.quotaTotal) * 100}%` }}
                    />
                  </div>
                </div>
                <p className="text-xs text-gray-500">
                  {userInfo.memberLevel === "premium" ? "高级会员享受无限额度" : "升级会员解锁更多额度"}
                </p>
              </div>

              {/* Membership Plans */}
              <div className="glass-card p-6">
                <h3 className="text-lg font-bold text-white mb-6">会员套餐</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {memberPlans.map((plan) => (
                    <div
                      key={plan.name}
                      className={`relative p-6 rounded-xl border-2 transition-all ${
                        plan.current
                          ? "border-primary bg-primary/5"
                          : "border-white/10 bg-dark-lighter hover:border-white/20"
                      }`}
                    >
                      {plan.recommended && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-gradient-to-r from-accent-orange to-yellow-500 text-white text-xs font-semibold rounded-full">
                          推荐
                        </div>
                      )}
                      <h4 className="text-lg font-bold text-white mb-2">{plan.name}</h4>
                      <div className="flex items-baseline mb-4">
                        <span className="text-3xl font-bold text-white">{plan.price}</span>
                        <span className="text-sm text-gray-400 ml-1">{plan.period}</span>
                      </div>
                      <ul className="space-y-2 mb-6">
                        {plan.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center space-x-2 text-sm text-gray-300">
                            <div className="w-1.5 h-1.5 rounded-full bg-accent-green" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <button
                        disabled={plan.current}
                        className={`w-full py-3 rounded-lg font-semibold transition-all ${
                          plan.current
                            ? "bg-dark-lighter text-gray-500 cursor-not-allowed"
                            : "bg-black text-white hover:bg-gray-800 hover:shadow-lg"
                        }`}
                      >
                        {plan.current ? "当前套餐" : "立即购买"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Usage History */}
              <div className="glass-card p-6">
                <h3 className="text-lg font-bold text-white mb-6">使用记录</h3>
                <div className="space-y-3">
                  {usageHistory.map((record, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-4 bg-dark-lighter rounded-lg border border-white/5"
                    >
                      <div>
                        <div className="text-sm font-semibold text-white">{record.feature}</div>
                        <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                          <span>{record.date}</span>
                          <span>·</span>
                          <span>{record.model}</span>
                        </div>
                      </div>
                      <div className="text-sm text-gray-400">-{record.tokens} tokens</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
