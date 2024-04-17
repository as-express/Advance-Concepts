import dashboard from './dashboard'
import type { HorizontalNavItems } from '@layouts/types'
import media from '@/shared/navigation/horizontal/control/media'
import trade from '@/shared/navigation/horizontal/trade'
import control from '@/shared/navigation/horizontal/control'
import marketplace from '@/shared/navigation/horizontal/control/marketplace'

export default [...dashboard, ...control, ...trade, ...media, ...marketplace] as HorizontalNavItems
