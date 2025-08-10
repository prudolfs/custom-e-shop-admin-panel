import React from 'react'
import { Link } from 'react-router-dom'

const ButtonLink = React.forwardRef((props, ref) => {
  const { to, ...rest } = props
  return <Link ref={ref} to={to} {...rest} />
})

export default ButtonLink
