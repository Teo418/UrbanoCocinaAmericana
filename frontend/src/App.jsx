import Layout from './components/Layout.jsx';
import { NotificationProvider } from './components/Notifications.jsx';
import HomePage from './pages/HomePage.jsx';
import MenuPage from './pages/MenuPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import SetupPage from './pages/SetupPage.jsx';
import { useHashRoute } from './utils/useHashRoute.js';

export default function App() {
  const route = useHashRoute();
  let page;

  if (['/', '/nosotros', '/galeria'].includes(route)) {
    page = <HomePage />;
  } else if (route === '/menu') {
    page = <MenuPage />;
  } else if (route === '/reservar' || route === '/reservas') {
    page = <SetupPage management={route === '/reservas'} />;
  } else {
    page = <NotFoundPage />;
  }

  return (
    <NotificationProvider>
      <Layout route={route}>{page}</Layout>
    </NotificationProvider>
  );
}
