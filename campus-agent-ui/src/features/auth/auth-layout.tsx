import { cn } from '@/lib/utils'
import { AuthAnimationSidebar } from '@/features/auth/components/auth-animation/auth-animation-panel'
import { AuthAnimationProvider } from '@/features/auth/context/auth-animation-context'

type AuthLayoutProps = {
  children: React.ReactNode
  contentClassName?: string
}

export function AuthLayout({ children, contentClassName }: AuthLayoutProps) {
  return (
    <AuthAnimationProvider>
      <div className='min-h-screen bg-white flex items-center justify-center'>
        <div className='flex items-center gap-0 max-w-5xl w-full mx-4'>
          <div className='w-[500px] h-[600px]'>
            <AuthAnimationSidebar />
          </div>

          <div className='flex-1 flex items-center justify-center px-8 py-10 min-h-[600px] bg-white'>
            <div
              className={cn(
                'w-full max-w-[400px]',
                contentClassName
              )}
            >
              {children}
            </div>
          </div>
        </div>
      </div>
    </AuthAnimationProvider>
  )
}
