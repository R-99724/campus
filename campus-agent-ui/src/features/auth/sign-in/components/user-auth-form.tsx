import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuthAnimation } from '@/features/auth/context/auth-animation-context'

interface UserAuthFormProps {
  redirectTo?: string
}

export function UserAuthForm({ redirectTo = '/' }: UserAuthFormProps) {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  
  const { setAuthAnimationState } = useAuthAnimation() || {}

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      // 调用后端登录 API
      const response = await fetch('http://localhost:8000/api/xuexitong/login/password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          account: username,
          password: password,
        }),
      })

      const data = await response.json()

      if (data.success) {
        // 登录成功，保存用户信息到 localStorage
        localStorage.setItem('user', JSON.stringify(data.data))
        navigate(redirectTo)
      } else {
        setError(data.message || '登录失败，请检查用户名和密码')
      }
    } catch (err) {
      setError('网络错误，请稍后重试')
      console.error('Login error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="username">用户名或已验证的手机号</Label>
        <Input
          id="username"
          type="text"
          placeholder="用户名或已验证的手机号"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value)
            setAuthAnimationState?.({ 
              focusedField: 'username',
              passwordLength: password.length 
            })
          }}
          onFocus={() => setAuthAnimationState?.({ focusedField: 'username' })}
          onBlur={() => setAuthAnimationState?.({ focusedField: null })}
          disabled={isLoading}
          required
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">密码</Label>
          <a
            href="/forgot-password"
            className="text-sm text-blue-600 hover:underline"
          >
            忘记密码？
          </a>
        </div>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="密码"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setAuthAnimationState?.({ 
                passwordLength: e.target.value.length,
                focusedField: 'password'
              })
            }}
            onFocus={() => {
              setAuthAnimationState?.({ 
                focusedField: 'password',
                showPassword: false
              })
            }}
            onBlur={() => setAuthAnimationState?.({ focusedField: null })}
            disabled={isLoading}
            required
          />
          <button
            type="button"
            onClick={() => {
              setShowPassword(!showPassword)
              setAuthAnimationState?.({ showPassword: !showPassword })
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 hover:text-gray-700"
          >
            {showPassword ? '隐藏' : '显示'}
          </button>
        </div>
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
        {isLoading ? '登录中...' : '登录'}
      </Button>

      <div className="text-center">
        <button
          type="button"
          onClick={() => navigate('/sign-in/phone')}
          className="text-sm text-gray-600 hover:text-gray-900"
        >
          使用验证码
        </button>
      </div>
    </form>
  )
}
