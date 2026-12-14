import type { ComponentProps } from 'react'
import { Link } from 'react-router'

type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'filter'
type ActionStyle = { variant?: ButtonVariant; className?: string }

function actionClass(variant: ButtonVariant, className: string) {
  return `action action--${variant} ${className}`.trimEnd()
}

export function Button({
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}: ActionStyle & ComponentProps<'button'>) {
  return <button type={type} className={actionClass(variant, className)} {...props} />
}

export function ButtonLink({
  variant = 'primary',
  className = '',
  ...props
}: ActionStyle & ComponentProps<typeof Link>) {
  return <Link className={actionClass(variant, className)} {...props} />
}
