import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuthAnimation } from '@/features/auth/context/auth-animation-context'

export function SignUpForm() {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  
  const { setIsTyping, setIsPasswordFocused, setShowPassword: setAnimShowPassword } = useAuthAnimation()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // 验证密码
    if (formData.password !== formData.confirmPassword) {
      setError('两次输入的密码不一致')
      return
    }

    if (formData.password.length < 6) {
      setError('密码长度不能少于6位')
      return
    }

    setIsLoading(true)

    try {
      // TODO: 调用后端注册 API
      // 暂时模拟注册成功
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // 注册成功，跳转到登录页
      navigate('/sign-in?registered=true')
    } catch (err) {
      setError('注册失败，请稍后重试')
      console.error('Register error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (field === 'username') {
      setIsTyping(value.length > 0)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="username">用户名</Label>
        <Input
          id="username"
          type="text"
          placeholder="请输入用户名"
          value={formData.username}
          onChange={(e) => handleChange('username', e.target.value)}
          onFocus={() => setIsTyping(true)}
          onBlur={() => setIsTyping(false)}
          disabled={isLoading}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">密码</Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="请输入密码（至少6位）"
            value={formData.password}
            onChange={(e) => handleChange('password', e.target.value)}
            onFocus={() => {
              setIsPasswordFocused(true)
              setAnimShowPassword(false)
            }}
            onBlur={() => setIsPasswordFocused(false)}
            disabled={isLoading}
            required
          />
          <button
            type="button"
            onClick={() => {
              setShowPassword(!showPassword)
              setAnimShowPassword(!showPassword)
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
          >
            {showPassword ? '隐藏' : '显示'}
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">确认密码</Label>
        <Input
          id="confirmPassword"
          type={showPassword ? 'text' : 'password'}
          placeholder="请再次输入密码"
          value={formData.confirmPassword}
          onChange={(e) => handleChange('confirmPassword', e.target.value)}
          disabled={isLoading}
          required
        />
      </div>

      {error && (
        <div className="text-sm text-red-500 text-center">
          {error}
        </div>
      )}

      <Button
        type="submit"
        className="w-full bg-black hover:bg-gray-800 text-white"
        disabled={isLoading}
      >
        {isLoading ? '注册中...' : '创建账号'}
      </Button>
    </form>
  )
}
