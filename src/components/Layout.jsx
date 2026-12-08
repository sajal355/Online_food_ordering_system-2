import { Outlet } from 'react-router-dom';
import Header from './Header.jsx';
import Toasts from './Toasts.jsx';

export default function Layout() {
  return (
    <div className="app">
      <Header />
      <main className="container">
        <Outlet />
      </main>
      <footer className="footer">
        Online Food Ordering System · classroom demo · data is stored in your browser only
      </footer>
      <Toasts />
    </div>
  );
}
