import { Link, useLocation } from 'react-router-dom'
import { AuthLayout } from '../auth-layout'
import { TermsFooter } from '../components/terms-footer'
import { UserAuthForm } from './components/user-auth-form'

export function SignIn() {
  const location = useLocation()
  const params = new URLSearchParams(location.search)
  const redirect = params.get('redirect') || '/'

  return (
    <AuthLayout>
      <div className='w-full space-y-8'>
        <div className='space-y-2 text-center'>
          <h2 className='text-2xl font-semibold tracking-tight'>
            登录
          </h2>
          <p className='text-gray-600 text-sm sm:text-base'>
            还没有账号？{' '}
            <Link
              to='/sign-up'
              className='hover:text-blue-600 font-medium underline underline-offset-4'
            >
              立即注册
            </Link>
          </p>
        </div>

        <UserAuthForm redirectTo={redirect} />

        <TermsFooter
          variant='sign-in'
          className='text-center'
        />
      </div>
    </AuthLayout>
  )
}
