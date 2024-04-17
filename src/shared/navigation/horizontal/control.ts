export default [
  {
    title: 'nav.system',
    label: 'Система',
    icon: { icon: 'tabler-server' },
    children: [
      {
        title: 'nav.partners',
        label: 'Партнеры',
        icon: { icon: 'tabler-heart-handshake' },
        to: 'control-account-partners',
        action: 'PartnerRead',
        subject: 'Partner',
      },
      {
        title: 'nav.proxy-center',
        label: 'Прокси центр',
        icon: { icon: 'tabler-server-2' },
        to: 'control-proxy',
        action: 'ProxyForm',
        subject: 'Proxy',
      },
      {
        title: 'nav.modules',
        label: 'Модули',
        icon: { icon: 'tabler-hexagons' },
        to: 'control-account-mods',
        action: 'ModForm',
        subject: 'Mod',
      },
      {
        title: 'nav.settings',
        label: 'Настройки',
        icon: { icon: 'tabler-settings' },
        to: 'control-setting',
        action: 'SettingForm',
        subject: 'Setting',
      },
      {
        title: 'nav.withdrawal',
        label: 'Заявки на вывод',
        icon: { icon: 'tabler-wallet' },
        to: 'withdrawal',
        action: 'WithdrawalForm',
        subject: 'Withdrawal',
      },
    ],
  },
]
