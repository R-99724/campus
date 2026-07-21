import { Link } from 'react-router-dom'
import { AuthLayout } from '../auth-layout'
import { TermsFooter } from '../components/terms-footer'
import { SignUpForm } from './components/sign-up-form'

export function SignUp() {
  return (
    <AuthLayout>
      <div className='w-full space-y-8'>
        <div className='space-y-2'>
          <h2 className='text-center text-2xl font-semibold tracking-tight sm:text-left'>
            创建账号
          </h2>
          <p className='text-gray-600 text-left text-sm sm:text-base'>
            已有账号？{' '}
            <Link
              to='/sign-in'
              className='hover:text-blue-600 font-medium underline underline-offset-4'
            >
              立即登录
            </Link>
          </p>
        </div>

        <SignUpForm />

        <TermsFooter
          variant='sign-up'
          className='text-center'
        />
      </div>
    </AuthLayout>
  )
}
