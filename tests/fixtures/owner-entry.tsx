import { createRoot } from 'react-dom/client';
import OwnerDashboard from '../../components/owner-dashboard';
import SubscriptionsPage from '../../components/subscriptions';
import PlansPage from '../../components/plans';
import AdminOutlets from '../../components/outlets';
import OwnerAdmin from '../../components/owner-admin';
import { ResourcePage } from '../../components/admin';
createRoot(document.getElementById('root')!).render(
  location.pathname.startsWith('/admin/templates') ? (
    <ResourcePage kind="templates" />
  ) : location.pathname.startsWith('/admin/plans') ? (
    <PlansPage />
  ) : location.pathname.startsWith('/admin/outlets') ? (
    <AdminOutlets />
  ) : location.pathname.startsWith('/admin/subscriptions') ? (
    <SubscriptionsPage />
  ) : location.pathname.startsWith('/admin') ? (
    <OwnerAdmin />
  ) : (
    <OwnerDashboard />
  ),
);
