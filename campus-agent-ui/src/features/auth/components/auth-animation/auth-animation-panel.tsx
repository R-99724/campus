import { cn } from '@/lib/utils'
import {
  defaultAuthAnimationState,
  useAuthAnimation,
} from '@/features/auth/context/auth-animation-context'
import { AnimatedCharacters } from './animated-characters'

export type AuthAnimationPanelProps = {
  isTyping: boolean
  isPasswordFocused: boolean
  showPassword: boolean
  passwordLength: number
  /** Default true for standalone previews. Set false for hidden until `lg` like split auth layout. */
  forceShowOnMobile?: boolean
  className?: string
  showChrome?: boolean
}

/**
 * White sidebar with mascot characters reacting to auth field state.
 */
export function AuthAnimationPanel(props: AuthAnimationPanelProps) {
  const forceShowOnMobile = props.forceShowOnMobile ?? true
  const showChrome = props.showChrome ?? true

  return (
    <div
      className={cn(
        'relative flex items-center justify-center bg-white h-full w-full',
        forceShowOnMobile ? 'flex' : 'hidden lg:flex',
        props.className
      )}
    >
      <div className='relative z-0 flex items-center justify-center px-8'>
        <AnimatedCharacters
          isTyping={props.isTyping}
          isPasswordFocused={props.isPasswordFocused}
          showPassword={props.showPassword}
          passwordLength={props.passwordLength}
        />
      </div>
    </div>
  )
}

/**
 * Wrapper for split auth layouts: consumes context, hidden on mobile.
 */
export function AuthAnimationSidebar() {
  const context = useAuthAnimation()
  const state = context?.state ?? defaultAuthAnimationState
  
  return (
    <AuthAnimationPanel
      isTyping={state.focusedField === 'username'}
      isPasswordFocused={state.focusedField === 'password'}
      showPassword={state.showPassword}
      passwordLength={state.passwordLength}
      forceShowOnMobile={false}
      className='lg:block'
    />
  )
}
