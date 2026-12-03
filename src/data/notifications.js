
const notifications = [
  {
    id: "notification-1",
    title: "Welcome to WorkFlex",
    message: "Your WorkFlex account is ready. Explore available features.",
    type: "info",
    read: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: "notification-2",
    title: "Complete your profile",
    message: "Add your skills and contact details to improve your profile.",
    type: "reminder",
    read: false,
    createdAt: new Date().toISOString(),
  },
];

export default notifications;
