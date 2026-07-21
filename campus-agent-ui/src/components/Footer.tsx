import { GraduationCap, Github, Mail } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="glass-card border-t border-white/10 mt-20">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & Description */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent-green rounded-lg flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gradient">校园智能体</span>
            </div>
            <p className="text-gray-400 text-sm max-w-md">
              为大学生打造的一站式AI辅助平台，整合学习通自动化、期末复习、代码助手等功能，让学习更高效。
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">快速导航</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/xuexitong" className="text-gray-400 hover:text-white transition-colors">
                  学习通助手
                </Link>
              </li>
              <li>
                <Link to="/review" className="text-gray-400 hover:text-white transition-colors">
                  期末复习
                </Link>
              </li>
              <li>
                <Link to="/code-assistant" className="text-gray-400 hover:text-white transition-colors">
                  代码助手
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">联系我们</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center space-x-2 text-gray-400">
                <Mail className="w-4 h-4" />
                <span>support@campus-ai.com</span>
              </li>
              <li className="flex items-center space-x-2 text-gray-400">
                <Github className="w-4 h-4" />
                <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-white/10 text-center text-gray-400 text-sm">
          <p>© 2026 校园智能体 CIA. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
