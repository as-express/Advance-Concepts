import dashboard from './dashboard'
import type { HorizontalNavItems } from '@layouts/types'
import media from '@/navigation/horizontal/control/media'
import finance from '@/navigation/horizontal/finance'
import trade from '@/navigation/horizontal/trade'
import control from '@/navigation/horizontal/control'
import marketplace from '@/navigation/horizontal/control/marketplace'
import marketing from '@/navigation/horizontal/control/marketing'
import utils from '@/navigation/horizontal/utils'

export default [...dashboard, ...control, ...trade, ...media, ...marketplace] as HorizontalNavItems
