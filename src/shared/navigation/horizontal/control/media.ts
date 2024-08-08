export default [
  {
    title: 'Медиа',
    icon: { icon: 'tabler-coffee' },
    children: [
      {
        title: 'Объявления',
        icon: { icon: 'tabler-message' },
        to: 'control-media-message',
        subject: 'Message',
        action: 'MessageForm',
      },
      {
        title: 'Отзывы о DEMETRA',
        icon: { icon: 'tabler-message-2-check' },
        to: 'control-media-reviews',
        subject: 'Review',
        action: 'ReviewRead',
        // subject: 'SystemReview',
        // action: 'SystemReviewRead',
      },
      {
        title: 'Отзывы о менеджерах',
        icon: { icon: 'tabler-user-check' },
        to: 'control-media-manager-reviews',
        subject: 'Review',
        action: 'ReviewRead',
      },
    ],
  },
]
