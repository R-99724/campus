import { cn } from '@/lib/utils'

interface TermsFooterProps {
  variant?: 'sign-in' | 'sign-up'
  className?: string
}

export function TermsFooter({
  variant = 'sign-in',
  className,
}: TermsFooterProps) {
  const text =
    variant === 'sign-in'
      ? '点击登录即表示您同意我们的'
      : '创建账号即表示您同意我们的'

  return (
    <p className={cn('text-xs text-gray-500', className)}>
      {text}{' '}
      <a
        href='/terms'
        target='_blank'
        rel='noopener noreferrer'
        className='underline hover:text-gray-700'
      >
        用户协议
      </a>{' '}
      和{' '}
      <a
        href='/privacy'
        target='_blank'
        rel='noopener noreferrer'
        className='underline hover:text-gray-700'
      >
        隐私政策
      </a>
      。
    </p>
  )
}
