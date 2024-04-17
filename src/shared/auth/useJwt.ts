import useJwt from '@core/auth/jwt/useJwt'
import axios from '@/shared/axios'

const { jwt } = useJwt(axios, {})
export default jwt
