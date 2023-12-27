export default [
  {
    title: 'Система',
    icon: { icon: 'tabler-server' },
    children: [
      {
        title: 'Партнеры',
        icon: { icon: 'tabler-heart-handshake' },
        to: 'control-account-partners',
        action: 'PartnerRead',
        subject: 'Partner',
      },
      {
        title: 'Прокси центр',
        icon: { icon: 'tabler-server-2' },
        to: 'control-proxy',
        action: 'ProxyForm',
        subject: 'Proxy',
      },
      {
        title: 'Модули',
        icon: { icon: 'tabler-hexagons' },
        to: 'control-account-mods',
        action: 'ModForm',
        subject: 'Mod',
      },
      {
        title: 'Настройки',
        icon: { icon: 'tabler-settings' },
        to: 'control-setting',
        action: 'SettingForm',
        subject: 'Setting',
      },
      {
        title: 'Заявки на вывод',
        icon: { icon: 'tabler-wallet' },
        to: 'withdrawal',
        action: 'WithdrawalForm',
        subject: 'Withdrawal',
      },
    ],
  },
]
