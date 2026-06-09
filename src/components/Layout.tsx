import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';

export function Layout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="content-area">
        <Outlet />
        <footer className="app-footer">
          Community tool, not affiliated with, endorsed by, or associated with Cfx.re, Rockstar Games, Take-Two Interactive, or any related brands.
        </footer>
      </main>
    </div>
  );
}
